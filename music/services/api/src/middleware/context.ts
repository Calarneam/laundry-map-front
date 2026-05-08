import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'
import { verifyAccessToken } from '../lib/auth.js'

export interface Context {
  userId: string | null
}

export async function createContext({ req }: FetchCreateContextFnOptions): Promise<Context> {
  const auth = req.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) return { userId: null }

  try {
    const userId = await verifyAccessToken(auth.slice(7))
    return { userId }
  } catch {
    return { userId: null }
  }
}
