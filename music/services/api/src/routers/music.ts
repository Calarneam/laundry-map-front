import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure } from '../lib/trpc.js'
import { sql, redis } from '../db/client.js'

const STREAMER_URL = process.env.STREAMER_URL ?? 'http://localhost:5001'
const STREAM_URL_TTL = 6 * 3600 // 6h — YouTube URLs expire

export const musicRouter = router({
  search: protectedProcedure
    .input(z.object({ q: z.string().min(1), limit: z.number().int().min(1).max(50).default(20) }))
    .query(async ({ input }) => {
      const res = await fetch(`${STREAMER_URL}/search?q=${encodeURIComponent(input.q)}&limit=${input.limit}`)
      if (!res.ok) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Search failed' })
      return res.json()
    }),

  streamUrl: protectedProcedure
    .input(z.object({ ytId: z.string() }))
    .query(async ({ input }) => {
      const cacheKey = `stream:${input.ytId}`
      const cached = await redis.get(cacheKey)
      if (cached) return { url: cached }

      const res = await fetch(`${STREAMER_URL}/url/${input.ytId}`)
      if (!res.ok) throw new TRPCError({ code: 'NOT_FOUND', message: 'Track not available' })
      const { url } = await res.json() as { url: string }

      await redis.setex(cacheKey, STREAM_URL_TTL, url)
      return { url }
    }),

  trackInfo: protectedProcedure
    .input(z.object({ ytId: z.string() }))
    .mutation(async ({ input }) => {
      const [track] = await sql`SELECT * FROM tracks WHERE yt_id = ${input.ytId}`
      if (track) return track

      const res = await fetch(`${STREAMER_URL}/info/${input.ytId}`)
      if (!res.ok) throw new TRPCError({ code: 'NOT_FOUND' })
      const info = await res.json() as Record<string, unknown>

      const [created] = await sql`
        INSERT INTO tracks (yt_id, title, artist, album, genre, duration_ms, cover_url)
        VALUES (${input.ytId}, ${info.title as string}, ${info.artist as string}, ${info.album as string | null},
                ${info.genre as string | null}, ${info.durationMs as number}, ${info.coverUrl as string | null})
        ON CONFLICT (yt_id) DO UPDATE SET cover_url = EXCLUDED.cover_url
        RETURNING *
      `
      return created
    }),

  recordPlay: protectedProcedure
    .input(z.object({
      trackId: z.string().uuid(),
      durationListenedMs: z.number().int().min(0),
      trackDurationMs: z.number().int().min(1),
      skipped: z.boolean(),
      skipAtMs: z.number().int().nullable(),
      source: z.enum(['search', 'playlist', 'library', 'rewind', 'radio']),
      device: z.enum(['web', 'desktop', 'mobile']),
    }))
    .mutation(async ({ ctx, input }) => {
      await sql`
        INSERT INTO play_events
          (user_id, track_id, duration_listened_ms, track_duration_ms, skipped, skip_at_ms, source, device)
        VALUES
          (${ctx.userId}, ${input.trackId}, ${input.durationListenedMs}, ${input.trackDurationMs},
           ${input.skipped}, ${input.skipAtMs}, ${input.source}, ${input.device})
      `
      return { success: true }
    }),
})
