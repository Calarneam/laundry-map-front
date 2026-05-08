import { createTRPCReact } from '@trpc/react-query'
import { httpBatchLink } from '@trpc/client'
import type { AppRouter } from '@music/api'

export const trpc = createTRPCReact<AppRouter>()

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export function makeTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${API_URL}/trpc`,
        headers() {
          const token = localStorage.getItem('accessToken')
          return token ? { Authorization: `Bearer ${token}` } : {}
        },
      }),
    ],
  })
}
