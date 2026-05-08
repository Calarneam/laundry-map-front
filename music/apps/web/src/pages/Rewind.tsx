import { trpc } from '@/lib/trpc'

function fmtMs(ms: number) {
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function RewindPage() {
  const year = new Date().getFullYear()
  const { data, isLoading } = trpc.analytics.rewind.useQuery({ year })

  if (isLoading) return <div className="p-6 text-zinc-400">Computing your Rewind...</div>
  if (!data) return null

  return (
    <div className="p-6 max-w-2xl flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Your {year} Rewind</h1>

      {/* Hero stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Minutes listened', value: fmtMs(data.totalListeningMs) },
          { label: 'Songs played', value: data.totalPlays.toLocaleString() },
          { label: 'Discoveries', value: data.discoveryCount.toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="bg-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-green-400">{s.value}</p>
            <p className="text-xs text-zinc-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Monthly bar chart */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Listening by month</h2>
        <div className="flex items-end gap-1.5 h-24">
          {data.monthlyMs.map((ms: number, i: number) => {
            const max = Math.max(...data.monthlyMs, 1)
            const months = ['J','F','M','A','M','J','J','A','S','O','N','D']
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-green-500 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                  style={{ height: `${(ms / max) * 80}px` }}
                />
                <span className="text-xs text-zinc-500">{months[i]}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top tracks */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Top songs</h2>
        <div className="flex flex-col gap-2">
          {data.topTracks.slice(0, 5).map((t: any, i: number) => (
            <div key={t.id} className="flex items-center gap-3">
              <span className="text-zinc-500 w-5 text-sm text-right">{i + 1}</span>
              {t.coverUrl
                ? <img src={t.coverUrl} alt={t.title} className="w-9 h-9 rounded object-cover" />
                : <div className="w-9 h-9 rounded bg-zinc-700" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.title}</p>
                <p className="text-xs text-zinc-400 truncate">{t.artist}</p>
              </div>
              <span className="text-xs text-zinc-500">{t.play_count}×</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top artists */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Top artists</h2>
        <div className="flex flex-col gap-2">
          {data.topArtists.slice(0, 5).map((a: any, i: number) => (
            <div key={a.artist} className="flex items-center gap-3">
              <span className="text-zinc-500 w-5 text-sm text-right">{i + 1}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{a.artist}</p>
                <p className="text-xs text-zinc-400">{fmtMs(Number(a.total_ms))} · {a.play_count} plays</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fun facts */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-zinc-800 rounded-xl p-4">
          <p className="text-zinc-400 text-xs mb-1">Peak listening hour</p>
          <p className="text-lg font-bold">{data.peakHour}:00 – {data.peakHour + 1}:00</p>
        </div>
        <div className="bg-zinc-800 rounded-xl p-4">
          <p className="text-zinc-400 text-xs mb-1">Longest streak</p>
          <p className="text-lg font-bold">{data.longestStreak} days</p>
        </div>
        <div className="bg-zinc-800 rounded-xl p-4">
          <p className="text-zinc-400 text-xs mb-1">Skip rate</p>
          <p className="text-lg font-bold">{data.skipRate}%</p>
        </div>
        <div className="bg-zinc-800 rounded-xl p-4">
          <p className="text-zinc-400 text-xs mb-1">Top genre</p>
          <p className="text-lg font-bold">{data.topGenres[0]?.genre ?? '—'}</p>
        </div>
      </div>
    </div>
  )
}
