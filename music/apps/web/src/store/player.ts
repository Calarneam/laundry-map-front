import { create } from 'zustand'
import { Howl } from 'howler'
import type { QueueItem, RepeatMode, DeviceType } from '@music/types'

interface PlayerState {
  queue: QueueItem[]
  currentIndex: number
  playing: boolean
  progress: number        // 0-1
  duration: number        // ms
  volume: number          // 0-1
  repeat: RepeatMode
  shuffle: boolean
  device: DeviceType

  // Internal
  _howl: Howl | null
  _startedAt: number | null
  _listenedMs: number

  // Actions
  play: (items: QueueItem[], startIndex?: number) => void
  togglePlay: () => void
  seek: (ratio: number) => void
  next: () => void
  prev: () => void
  setVolume: (v: number) => void
  setRepeat: (r: RepeatMode) => void
  toggleShuffle: () => void
  addToQueue: (item: QueueItem) => void
  clearQueue: () => void
}

function resolveStreamUrl(ytId: string): string {
  const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  // The actual URL is fetched via tRPC; here we proxy through the streamer
  return `${api.replace(':4000', ':5001')}/stream/${ytId}`
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: -1,
  playing: false,
  progress: 0,
  duration: 0,
  volume: 0.8,
  repeat: 'none',
  shuffle: false,
  device: (navigator.userAgent.includes('Mobile') ? 'mobile' : 'web') as DeviceType,
  _howl: null,
  _startedAt: null,
  _listenedMs: 0,

  play(items, startIndex = 0) {
    get()._howl?.unload()
    const item = items[startIndex]
    if (!item) return

    const howl = new Howl({
      src: [resolveStreamUrl(item.track.ytId)],
      html5: true,
      volume: get().volume,
      format: ['webm', 'mp3'],
      onplay() {
        set({ playing: true, _startedAt: Date.now() })
        const tick = () => {
          if (!get().playing) return
          const h = get()._howl
          if (!h) return
          const seek = h.seek() as number
          const dur = h.duration()
          set({ progress: dur ? seek / dur : 0, duration: dur * 1000 })
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      onpause() {
        const now = Date.now()
        const started = get()._startedAt
        if (started) set({ _listenedMs: get()._listenedMs + (now - started), _startedAt: null })
        set({ playing: false })
      },
      onend() {
        const now = Date.now()
        const started = get()._startedAt
        const listenedMs = get()._listenedMs + (started ? now - started : 0)
        // Emit play event (picked up by analytics hook)
        window.dispatchEvent(new CustomEvent('music:play_end', {
          detail: { item, listenedMs, skipped: false, skipAtMs: null }
        }))
        set({ playing: false, progress: 0, _startedAt: null, _listenedMs: 0 })
        get().next()
      },
    })

    set({ queue: items, currentIndex: startIndex, _howl: howl, progress: 0, _listenedMs: 0 })
    howl.play()
  },

  togglePlay() {
    const { _howl, playing } = get()
    if (!_howl) return
    if (playing) {
      _howl.pause()
    } else {
      _howl.play()
    }
  },

  seek(ratio) {
    const { _howl } = get()
    if (!_howl) return
    const dur = _howl.duration()
    _howl.seek(dur * ratio)
    set({ progress: ratio })
  },

  next() {
    const { queue, currentIndex, repeat, shuffle } = get()
    if (!queue.length) return
    if (repeat === 'one') { get()._howl?.seek(0); get()._howl?.play(); return }
    let next = shuffle
      ? Math.floor(Math.random() * queue.length)
      : currentIndex + 1
    if (next >= queue.length) {
      if (repeat === 'all') next = 0
      else return
    }
    get().play(queue, next)
  },

  prev() {
    const { queue, currentIndex, _howl } = get()
    const seek = _howl?.seek() as number ?? 0
    if (seek > 3) { _howl?.seek(0); return }
    const prev = Math.max(0, currentIndex - 1)
    get().play(queue, prev)
  },

  setVolume(v) {
    get()._howl?.volume(v)
    set({ volume: v })
  },

  setRepeat(r) { set({ repeat: r }) },
  toggleShuffle() { set((s) => ({ shuffle: !s.shuffle })) },

  addToQueue(item) {
    set((s) => ({ queue: [...s.queue, item] }))
  },

  clearQueue() {
    get()._howl?.unload()
    set({ queue: [], currentIndex: -1, playing: false, progress: 0, _howl: null })
  },
}))
