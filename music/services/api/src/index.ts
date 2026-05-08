import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { trpcServer } from '@hono/trpc-server'
import { router } from './lib/trpc.js'
import { createContext } from './middleware/context.js'
import { authRouter } from './routers/auth.js'
import { musicRouter } from './routers/music.js'
import { playlistsRouter } from './routers/playlists.js'
import { libraryRouter } from './routers/library.js'
import { analyticsRouter } from './routers/analytics.js'

export const appRouter = router({
  auth: authRouter,
  music: musicRouter,
  playlists: playlistsRouter,
  library: libraryRouter,
  analytics: analyticsRouter,
})

export type AppRouter = typeof appRouter

const app = new Hono()

app.use('*', cors({
  origin: (origin) => origin ?? '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  credentials: true,
}))

app.get('/health', (c) => c.json({ status: 'ok', ts: Date.now() }))

app.use('/trpc/*', trpcServer({
  router: appRouter,
  createContext,
}))

const port = Number(process.env.PORT ?? 4000)
console.log(`API listening on http://0.0.0.0:${port}`)

serve({ fetch: app.fetch, port, hostname: '0.0.0.0' })
