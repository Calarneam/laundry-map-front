import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { trpc, makeTrpcClient } from '@/lib/trpc'
import { useAuthStore } from '@/store/auth'
import { Sidebar } from '@/components/layout/Sidebar'
import { Player } from '@/components/player/Player'
import { SearchPage } from '@/pages/Search'
import { RewindPage } from '@/pages/Rewind'
import { usePlayerStore } from '@/store/player'
import { trpc as t } from '@/lib/trpc'

function AnalyticsRecorder() {
  const recordPlay = t.music.recordPlay.useMutation()
  const device = usePlayerStore((s) => s.device)

  useEffect(() => {
    function onPlayEnd(e: Event) {
      const { item, listenedMs, skipped, skipAtMs } = (e as CustomEvent).detail
      if (!item.track.id) return
      recordPlay.mutate({
        trackId: item.track.id,
        durationListenedMs: Math.floor(listenedMs),
        trackDurationMs: item.track.durationMs,
        skipped,
        skipAtMs,
        source: item.source,
        device,
      })
    }
    window.addEventListener('music:play_end', onPlayEnd)
    return () => window.removeEventListener('music:play_end', onPlayEnd)
  }, [device])

  return null
}

function AppShell() {
  const { accessToken } = useAuthStore()
  if (!accessToken) return <Navigate to="/login" replace />

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-24 bg-gradient-to-b from-zinc-800 to-black">
        <Routes>
          <Route path="/" element={<div className="p-6"><h1 className="text-2xl font-bold">Home</h1></div>} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/library" element={<div className="p-6"><h1 className="text-2xl font-bold">Library</h1></div>} />
          <Route path="/rewind" element={<RewindPage />} />
          <Route path="/playlist/:id" element={<div className="p-6"><h1 className="text-2xl font-bold">Playlist</h1></div>} />
        </Routes>
      </main>
      <Player />
      <AnalyticsRecorder />
    </div>
  )
}

export default function App() {
  const [queryClient] = useState(() => new QueryClient())
  const [trpcClient] = useState(() => makeTrpcClient())

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<div className="p-6 text-white">Login page (TODO)</div>} />
            <Route path="/*" element={<AppShell />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </trpc.Provider>
  )
}
