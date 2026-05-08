import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, publicProcedure, protectedProcedure } from '../lib/trpc.js'
import { sql } from '../db/client.js'
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  storeRefreshToken,
  revokeRefreshToken,
  isRefreshTokenValid,
} from '../lib/auth.js'

export const authRouter = router({
  register: publicProcedure
    .input(z.object({
      username: z.string().min(3).max(32),
      email: z.string().email(),
      password: z.string().min(8),
    }))
    .mutation(async ({ input }) => {
      const [existing] = await sql`
        SELECT id FROM users WHERE email = ${input.email} OR username = ${input.username}
      `
      if (existing) throw new TRPCError({ code: 'CONFLICT', message: 'Email or username already taken' })

      const password = await hashPassword(input.password)
      const [user] = await sql`
        INSERT INTO users (username, email, password)
        VALUES (${input.username}, ${input.email}, ${password})
        RETURNING id, username, email, avatar_url, created_at
      `

      const accessToken = await signAccessToken(user.id)
      const refreshToken = await signRefreshToken(user.id)
      await storeRefreshToken(user.id, refreshToken)

      return { user, accessToken, refreshToken, expiresIn: 900 }
    }),

  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      const [user] = await sql`SELECT * FROM users WHERE email = ${input.email}`
      if (!user) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' })

      const valid = await verifyPassword(input.password, user.password)
      if (!valid) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' })

      const accessToken = await signAccessToken(user.id)
      const refreshToken = await signRefreshToken(user.id)
      await storeRefreshToken(user.id, refreshToken)

      const { password: _, ...safeUser } = user
      return { user: safeUser, accessToken, refreshToken, expiresIn: 900 }
    }),

  refresh: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      const valid = await isRefreshTokenValid(input.refreshToken)
      if (!valid) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid refresh token' })

      const userId = await verifyRefreshToken(input.refreshToken)
      await revokeRefreshToken(input.refreshToken)

      const accessToken = await signAccessToken(userId)
      const refreshToken = await signRefreshToken(userId)
      await storeRefreshToken(userId, refreshToken)

      return { accessToken, refreshToken, expiresIn: 900 }
    }),

  logout: protectedProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      await revokeRefreshToken(input.refreshToken)
      return { success: true }
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    const [user] = await sql`
      SELECT id, username, email, avatar_url, created_at FROM users WHERE id = ${ctx.userId}
    `
    if (!user) throw new TRPCError({ code: 'NOT_FOUND' })
    return user
  }),
})
