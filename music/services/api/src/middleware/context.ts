import type { Context as HonoContext } from 'hono'
import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'
import { verifyAccessToken } from '../lib/auth.js'

export interface Context extends Record<string, unknown> {
  userId: string | null
}

export async function createContext(
  _opts: FetchCreateContextFnOptions,
  c: HonoContext,
): Promise<Context> {
  const auth = c.req.header('authorization')
  if (!auth?.startsWith('Bearer ')) return { userId: null }

  try {
    const userId = await verifyAccessToken(auth.slice(7))
    return { userId }
  } catch {
    return { userId: null }
  }
}
