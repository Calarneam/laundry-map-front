// ─── User ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  username: string
  email: string
  avatarUrl: string | null
  createdAt: string
}

// ─── Track ───────────────────────────────────────────────────────────────────

export interface Track {
  id: string
  ytId: string
  title: string
  artist: string
  album: string | null
  genre: string | null
  durationMs: number
  coverUrl: string | null
  cachedPath: string | null
}

export interface SearchResult {
  ytId: string
  title: string
  artist: string
  album: string | null
  durationMs: number
  coverUrl: string | null
}

// ─── Playlist ─────────────────────────────────────────────────────────────────

export interface Playlist {
  id: string
  userId: string
  name: string
  coverUrl: string | null
  trackCount: number
  createdAt: string
  updatedAt: string
}

export interface PlaylistWithTracks extends Playlist {
  tracks: PlaylistTrack[]
}

export interface PlaylistTrack extends Track {
  position: number
  addedAt: string
}

// ─── Player ──────────────────────────────────────────────────────────────────

export type RepeatMode = 'none' | 'one' | 'all'

export type PlaySource = 'search' | 'playlist' | 'library' | 'rewind' | 'radio'

export interface QueueItem {
  track: Track
  source: PlaySource
  playlistId?: string
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export type DeviceType = 'web' | 'desktop' | 'mobile'

export interface PlayEvent {
  trackId: string
  startedAt: string
  durationListenedMs: number
  trackDurationMs: number
  skipped: boolean
  skipAtMs: number | null
  source: PlaySource
  device: DeviceType
}

// ─── Rewind ──────────────────────────────────────────────────────────────────

export interface RewindStats {
  year: number
  totalListeningMs: number
  totalPlays: number
  topTracks: Array<{ track: Track; playCount: number }>
  topArtists: Array<{ artist: string; playCount: number; totalMs: number }>
  topGenres: Array<{ genre: string; percentage: number }>
  peakHour: number
  longestStreak: number
  skipRate: number
  discoveryCount: number
  monthlyMs: number[]
}

// ─── API Responses ───────────────────────────────────────────────────────────

export interface ApiError {
  code: string
  message: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}
