import { useState } from 'react'
import { Search as SearchIcon, Play, Plus } from 'lucide-react'
import { trpc } from '@/lib/trpc'
import { usePlayerStore } from '@/store/player'
import type { SearchResult, Track } from '@music/types'

function fmt(ms: number) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function SearchPage() {
  const [q, setQ] = useState('')
  const [submitted, setSubmitted] = useState('')
  const { data, isFetching } = trpc.music.search.useQuery(
    { q: submitted },
    { enabled: submitted.length > 0 },
  )
  const play = usePlayerStore((s) => s.play)
  const addToQueue = usePlayerStore((s) => s.addToQueue)
  const trackInfo = trpc.music.trackInfo.useMutation()

  async function playTrack(_result: SearchResult, allResults: SearchResult[], idx: number) {
    const items = await Promise.all(
      allResults.map(async (r) => {
        const track = await trackInfo.mutateAsync({ ytId: r.ytId }) as unknown as Track
        return { track, source: 'search' as const }
      })
    )
    play(items, idx)
  }

  return (
    <div className="p-6 max-w-3xl">
      <form
        onSubmit={(e) => { e.preventDefault(); setSubmitted(q) }}
        className="flex gap-2 mb-8"
      >
        <div className="relative flex-1">
          <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Artists, songs, albums..."
            className="w-full bg-zinc-800 rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>
        <button type="submit" className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:scale-105 transition-transform">
          Search
        </button>
      </form>

      {isFetching && <p className="text-zinc-400 text-sm">Searching...</p>}

      {data?.results && (
        <div className="flex flex-col gap-1">
          {data.results.map((r: SearchResult, idx: number) => (
            <div
              key={r.ytId}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-zinc-800 group cursor-pointer"
              onClick={() => playTrack(r, data.results, idx)}
            >
              {r.coverUrl
                ? <img src={r.coverUrl} alt={r.title} className="w-10 h-10 rounded object-cover" />
                : <div className="w-10 h-10 rounded bg-zinc-700" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{r.title}</p>
                <p className="text-xs text-zinc-400 truncate">{r.artist}{r.album ? ` · ${r.album}` : ''}</p>
              </div>
              <span className="text-xs text-zinc-500 mr-2">{fmt(r.durationMs)}</span>
              <button
                className="opacity-0 group-hover:opacity-100 text-white bg-zinc-700 p-1.5 rounded-full transition-opacity"
                onClick={(e) => { e.stopPropagation(); addToQueue({ track: r as any, source: 'search' }) }}
              >
                <Plus size={14} />
              </button>
              <button className="opacity-0 group-hover:opacity-100 text-white bg-green-500 p-1.5 rounded-full transition-opacity">
                <Play size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
