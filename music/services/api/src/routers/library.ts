import { z } from 'zod'
import { router, protectedProcedure } from '../lib/trpc.js'
import { sql } from '../db/client.js'

export const libraryRouter = router({
  list: protectedProcedure
    .input(z.object({ page: z.number().int().min(1).default(1), limit: z.number().int().min(1).max(100).default(50) }))
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit
      const tracks = await sql`
        SELECT t.*, l.added_at
        FROM library l
        JOIN tracks t ON t.id = l.track_id
        WHERE l.user_id = ${ctx.userId}
        ORDER BY l.added_at DESC
        LIMIT ${input.limit} OFFSET ${offset}
      `
      const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM library WHERE user_id = ${ctx.userId}`
      return { tracks, total: count, page: input.page, limit: input.limit }
    }),

  add: protectedProcedure
    .input(z.object({ trackId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await sql`
        INSERT INTO library (user_id, track_id) VALUES (${ctx.userId}, ${input.trackId}) ON CONFLICT DO NOTHING
      `
      return { success: true }
    }),

  remove: protectedProcedure
    .input(z.object({ trackId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await sql`DELETE FROM library WHERE user_id = ${ctx.userId} AND track_id = ${input.trackId}`
      return { success: true }
    }),

  has: protectedProcedure
    .input(z.object({ trackId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [row] = await sql`SELECT 1 FROM library WHERE user_id = ${ctx.userId} AND track_id = ${input.trackId}`
      return { liked: !!row }
    }),
})
