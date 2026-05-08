import os
import json
import asyncio
from pathlib import Path
from typing import Optional

import redis.asyncio as aioredis
import yt_dlp
from ytmusicapi import YTMusic
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse

CACHE_DIR = Path(os.environ.get("CACHE_DIR", "/tmp/audio_cache"))
CACHE_DIR.mkdir(parents=True, exist_ok=True)

REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")
PORT = int(os.environ.get("PORT", 5001))

app = FastAPI(title="Music Streamer")
ytm = YTMusic()

_redis: Optional[aioredis.Redis] = None


async def get_redis() -> aioredis.Redis:
    global _redis
    if _redis is None:
        _redis = await aioredis.from_url(REDIS_URL, decode_responses=True)
    return _redis


def _ydl_opts_info(yt_id: str) -> dict:
    return {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "format": "bestaudio[ext=webm]/bestaudio/best",
    }


def _ydl_opts_stream() -> dict:
    return {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "format": "bestaudio[ext=webm]/bestaudio/best",
        "get_url": True,
    }


def _get_direct_url(yt_id: str) -> str:
    url = f"https://www.youtube.com/watch?v={yt_id}"
    with yt_dlp.YoutubeDL(_ydl_opts_stream()) as ydl:
        info = ydl.extract_info(url, download=False)
        if not info:
            raise ValueError("No info extracted")
        formats = info.get("formats", [info])
        # Prefer audio-only formats
        audio_formats = [f for f in formats if f.get("acodec") != "none" and f.get("vcodec") == "none"]
        best = audio_formats[-1] if audio_formats else formats[-1]
        direct_url = best.get("url")
        if not direct_url:
            raise ValueError("No URL found")
        return direct_url


def _get_track_info(yt_id: str) -> dict:
    url = f"https://www.youtube.com/watch?v={yt_id}"
    with yt_dlp.YoutubeDL(_ydl_opts_info(yt_id)) as ydl:
        info = ydl.extract_info(url, download=False)
        if not info:
            raise ValueError("No info extracted")
        return {
            "ytId": yt_id,
            "title": info.get("title", "Unknown"),
            "artist": info.get("uploader", info.get("channel", "Unknown")),
            "album": None,
            "genre": None,
            "durationMs": int((info.get("duration") or 0) * 1000),
            "coverUrl": info.get("thumbnail"),
        }


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/search")
async def search(q: str, limit: int = 20):
    """Search via YouTube Music API."""
    try:
        results = ytm.search(q, filter="songs", limit=limit)
        tracks = []
        for r in results[:limit]:
            duration_ms = 0
            if r.get("duration"):
                parts = str(r["duration"]).split(":")
                if len(parts) == 2:
                    duration_ms = (int(parts[0]) * 60 + int(parts[1])) * 1000
                elif len(parts) == 3:
                    duration_ms = (int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])) * 1000

            thumbnails = r.get("thumbnails", [])
            cover_url = thumbnails[-1]["url"] if thumbnails else None

            tracks.append({
                "ytId": r.get("videoId"),
                "title": r.get("title", "Unknown"),
                "artist": ", ".join(a["name"] for a in r.get("artists", [])) or "Unknown",
                "album": r.get("album", {}).get("name") if r.get("album") else None,
                "durationMs": duration_ms,
                "coverUrl": cover_url,
            })
        return {"results": tracks}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/url/{yt_id}")
async def get_stream_url(yt_id: str):
    """Return a direct audio URL for the given YouTube video ID."""
    r = await get_redis()
    cache_key = f"url:{yt_id}"

    cached = await r.get(cache_key)
    if cached:
        return {"url": cached}

    try:
        url = await asyncio.to_thread(_get_direct_url, yt_id)
        # Cache for 5h50m (YouTube URLs typically valid for 6h)
        await r.setex(cache_key, 21000, url)
        return {"url": url}
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Track not available: {e}")


@app.get("/info/{yt_id}")
async def get_info(yt_id: str):
    """Return track metadata for the given YouTube video ID."""
    r = await get_redis()
    cache_key = f"info:{yt_id}"

    cached = await r.get(cache_key)
    if cached:
        return json.loads(cached)

    try:
        info = await asyncio.to_thread(_get_track_info, yt_id)
        await r.setex(cache_key, 86400, json.dumps(info))  # cache 24h
        return info
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@app.get("/stream/{yt_id}")
async def stream_audio(yt_id: str):
    """Proxy-stream audio directly to the client (fallback for non-CORS environments)."""
    import httpx

    try:
        url = await asyncio.to_thread(_get_direct_url, yt_id)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

    async def audio_generator():
        async with httpx.AsyncClient(timeout=30) as client:
            async with client.stream("GET", url) as response:
                async for chunk in response.aiter_bytes(chunk_size=65536):
                    yield chunk

    return StreamingResponse(
        audio_generator(),
        media_type="audio/webm",
        headers={"Accept-Ranges": "bytes"},
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, workers=2)
