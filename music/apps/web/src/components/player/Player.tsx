import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Heart } from 'lucide-react'
import { usePlayerStore } from '@/store/player'
import type { RepeatMode } from '@music/types'

export function Player() {
  const {
    queue, currentIndex, playing, progress, duration, volume,
    repeat, shuffle, togglePlay, seek, next, prev, setVolume, setRepeat, toggleShuffle,
  } = usePlayerStore()

  const current = queue[currentIndex]
  if (!current) return null

  const { track } = current
  const elapsed = Math.floor((progress * duration) / 1000)
  const total = Math.floor(duration / 1000)

  function fmt(s: number) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }

  const repeatIcons: Record<RepeatMode, string> = { none: 'opacity-40', one: 'text-green-400', all: 'text-green-400' }

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-zinc-900 border-t border-zinc-800 flex items-center px-4 gap-4 z-50">
      {/* Track info */}
      <div className="flex items-center gap-3 w-56 min-w-0">
        {track.coverUrl
          ? <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded object-cover shrink-0" />
          : <div className="w-12 h-12 rounded bg-zinc-700 shrink-0" />}
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{track.title}</p>
          <p className="text-xs text-zinc-400 truncate">{track.artist}</p>
        </div>
        <button className="text-zinc-400 hover:text-white shrink-0">
          <Heart size={16} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center gap-1 max-w-xl mx-auto">
        <div className="flex items-center gap-4">
          <button onClick={toggleShuffle} className={shuffle ? 'text-green-400' : 'text-zinc-400 hover:text-white'}>
            <Shuffle size={18} />
          </button>
          <button onClick={prev} className="text-zinc-400 hover:text-white">
            <SkipBack size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
          >
            {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </button>
          <button onClick={next} className="text-zinc-400 hover:text-white">
            <SkipForward size={20} />
          </button>
          <button
            onClick={() => setRepeat(repeat === 'none' ? 'all' : repeat === 'all' ? 'one' : 'none')}
            className={`${repeatIcons[repeat]} hover:opacity-100`}
          >
            <Repeat size={18} />
          </button>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2 w-full">
          <span className="text-xs text-zinc-400 w-8 text-right">{fmt(elapsed)}</span>
          <input
            type="range" min={0} max={1} step={0.001} value={progress}
            onChange={(e) => seek(Number(e.target.value))}
            className="flex-1 h-1 accent-white cursor-pointer"
          />
          <span className="text-xs text-zinc-400 w-8">{fmt(total)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 w-36 justify-end">
        <Volume2 size={16} className="text-zinc-400" />
        <input
          type="range" min={0} max={1} step={0.01} value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-24 h-1 accent-white cursor-pointer"
        />
      </div>
    </div>
  )
}
