import { NavLink } from 'react-router-dom'
import { Home, Search, Library, BarChart2, Plus } from 'lucide-react'
import { trpc } from '@/lib/trpc'

const nav = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/library', icon: Library, label: 'Library' },
  { to: '/rewind', icon: BarChart2, label: 'Rewind' },
]

export function Sidebar() {
  const { data: playlists } = trpc.playlists.list.useQuery()
  const createPlaylist = trpc.playlists.create.useMutation()

  return (
    <aside className="w-60 shrink-0 bg-black flex flex-col gap-2 p-2 overflow-y-auto">
      <nav className="bg-zinc-900 rounded-lg p-3 flex flex-col gap-1">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
               ${isActive ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="bg-zinc-900 rounded-lg p-3 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-semibold text-zinc-400">Playlists</span>
          <button
            onClick={() => createPlaylist.mutate({ name: 'New playlist' })}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <Plus size={18} />
          </button>
        </div>
        {playlists?.map((p) => (
          <NavLink
            key={p.id} to={`/playlist/${p.id}`}
            className={({ isActive }) =>
              `px-2 py-1.5 rounded text-sm truncate transition-colors
               ${isActive ? 'text-white bg-zinc-700' : 'text-zinc-400 hover:text-white'}`}
          >
            {p.name}
          </NavLink>
        ))}
      </div>
    </aside>
  )
}
