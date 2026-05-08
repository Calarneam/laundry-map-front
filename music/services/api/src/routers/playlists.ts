import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure } from '../lib/trpc.js'
import { sql } from '../db/client.js'

export const playlistsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return sql`
      SELECT p.*, COUNT(pt.track_id)::int AS track_count
      FROM playlists p
      LEFT JOIN playlist_tracks pt ON pt.playlist_id = p.id
      WHERE p.user_id = ${ctx.userId}
      GROUP BY p.id
      ORDER BY p.updated_at DESC
    `
  }),

  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [playlist] = await sql`
        SELECT * FROM playlists WHERE id = ${input.id} AND user_id = ${ctx.userId}
      `
      if (!playlist) throw new TRPCError({ code: 'NOT_FOUND' })

      const tracks = await sql`
        SELECT t.*, pt.position, pt.added_at
        FROM playlist_tracks pt
        JOIN tracks t ON t.id = pt.track_id
        WHERE pt.playlist_id = ${input.id}
        ORDER BY pt.position ASC
      `
      return { ...playlist, tracks }
    }),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(100) }))
    .mutation(async ({ ctx, input }) => {
      const [playlist] = await sql`
        INSERT INTO playlists (user_id, name) VALUES (${ctx.userId}, ${input.name}) RETURNING *
      `
      return playlist
    }),

  rename: protectedProcedure
    .input(z.object({ id: z.string().uuid(), name: z.string().min(1).max(100) }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await sql`
        UPDATE playlists SET name = ${input.name}, updated_at = now()
        WHERE id = ${input.id} AND user_id = ${ctx.userId}
        RETURNING *
      `
      if (!updated) throw new TRPCError({ code: 'NOT_FOUND' })
      return updated
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await sql`DELETE FROM playlists WHERE id = ${input.id} AND user_id = ${ctx.userId}`
      return { success: true }
    }),

  addTrack: protectedProcedure
    .input(z.object({ playlistId: z.string().uuid(), trackId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [playlist] = await sql`SELECT id FROM playlists WHERE id = ${input.playlistId} AND user_id = ${ctx.userId}`
      if (!playlist) throw new TRPCError({ code: 'NOT_FOUND' })

      const [{ max }] = await sql`
        SELECT COALESCE(MAX(position), -1) AS max FROM playlist_tracks WHERE playlist_id = ${input.playlistId}
      `
      await sql`
        INSERT INTO playlist_tracks (playlist_id, track_id, position)
        VALUES (${input.playlistId}, ${input.trackId}, ${(max as number) + 1})
        ON CONFLICT DO NOTHING
      `
      await sql`UPDATE playlists SET updated_at = now() WHERE id = ${input.playlistId}`
      return { success: true }
    }),

  removeTrack: protectedProcedure
    .input(z.object({ playlistId: z.string().uuid(), trackId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await sql`
        DELETE FROM playlist_tracks WHERE playlist_id = ${input.playlistId} AND track_id = ${input.trackId}
      `
      return { success: true }
    }),
})
