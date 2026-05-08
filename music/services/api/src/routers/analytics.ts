import { z } from 'zod'
import { router, protectedProcedure } from '../lib/trpc.js'
import { sql } from '../db/client.js'

export const analyticsRouter = router({
  rewind: protectedProcedure
    .input(z.object({ year: z.number().int().min(2024).max(2100) }))
    .query(async ({ ctx, input }) => {
      const start = `${input.year}-01-01`
      const end = `${input.year + 1}-01-01`

      const [totals] = await sql`
        SELECT
          COUNT(*)::int AS total_plays,
          COALESCE(SUM(duration_listened_ms), 0)::bigint AS total_ms,
          ROUND(AVG(CASE WHEN skipped THEN 1 ELSE 0 END) * 100, 1) AS skip_rate
        FROM play_events
        WHERE user_id = ${ctx.userId}
          AND started_at >= ${start}
          AND started_at < ${end}
      `

      const topTracks = await sql`
        SELECT t.*, COUNT(*)::int AS play_count
        FROM play_events pe
        JOIN tracks t ON t.id = pe.track_id
        WHERE pe.user_id = ${ctx.userId}
          AND pe.started_at >= ${start}
          AND pe.started_at < ${end}
          AND NOT pe.skipped
        GROUP BY t.id
        ORDER BY play_count DESC
        LIMIT 10
      `

      const topArtists = await sql`
        SELECT t.artist, COUNT(*)::int AS play_count, SUM(pe.duration_listened_ms)::bigint AS total_ms
        FROM play_events pe
        JOIN tracks t ON t.id = pe.track_id
        WHERE pe.user_id = ${ctx.userId}
          AND pe.started_at >= ${start}
          AND pe.started_at < ${end}
        GROUP BY t.artist
        ORDER BY play_count DESC
        LIMIT 10
      `

      const topGenres = await sql`
        SELECT
          COALESCE(t.genre, 'Unknown') AS genre,
          COUNT(*)::int AS play_count,
          ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 1) AS percentage
        FROM play_events pe
        JOIN tracks t ON t.id = pe.track_id
        WHERE pe.user_id = ${ctx.userId}
          AND pe.started_at >= ${start}
          AND pe.started_at < ${end}
        GROUP BY t.genre
        ORDER BY play_count DESC
        LIMIT 5
      `

      const peakHour = await sql`
        SELECT EXTRACT(HOUR FROM started_at)::int AS hour, COUNT(*) AS cnt
        FROM play_events
        WHERE user_id = ${ctx.userId}
          AND started_at >= ${start}
          AND started_at < ${end}
        GROUP BY hour
        ORDER BY cnt DESC
        LIMIT 1
      `

      const monthlyMs = await sql`
        SELECT
          EXTRACT(MONTH FROM started_at)::int AS month,
          SUM(duration_listened_ms)::bigint AS total_ms
        FROM play_events
        WHERE user_id = ${ctx.userId}
          AND started_at >= ${start}
          AND started_at < ${end}
        GROUP BY month
        ORDER BY month
      `

      // Jours d'écoute consécutifs (streak)
      const [streak] = await sql`
        WITH days AS (
          SELECT DISTINCT DATE(started_at) AS d
          FROM play_events
          WHERE user_id = ${ctx.userId}
            AND started_at >= ${start}
            AND started_at < ${end}
        ),
        groups AS (
          SELECT d, d - (ROW_NUMBER() OVER (ORDER BY d))::int AS grp FROM days
        )
        SELECT MAX(cnt)::int AS longest_streak
        FROM (SELECT COUNT(*) AS cnt FROM groups GROUP BY grp) s
      `

      const discoveryCount = await sql`
        SELECT COUNT(DISTINCT track_id)::int AS count
        FROM play_events pe
        WHERE user_id = ${ctx.userId}
          AND started_at >= ${start}
          AND started_at < ${end}
          AND NOT EXISTS (
            SELECT 1 FROM play_events pe2
            WHERE pe2.user_id = ${ctx.userId}
              AND pe2.track_id = pe.track_id
              AND pe2.started_at < ${start}
          )
      `

      const monthlyArray = Array.from({ length: 12 }, (_, i) => {
        const row = monthlyMs.find((r) => r.month === i + 1)
        return row ? Number(row.total_ms) : 0
      })

      return {
        year: input.year,
        totalPlays: totals.total_plays ?? 0,
        totalListeningMs: Number(totals.total_ms ?? 0),
        skipRate: Number(totals.skip_rate ?? 0),
        topTracks,
        topArtists,
        topGenres,
        peakHour: peakHour[0]?.hour ?? 0,
        longestStreak: streak?.longest_streak ?? 0,
        discoveryCount: discoveryCount[0]?.count ?? 0,
        monthlyMs: monthlyArray,
      }
    }),

  weekStats: protectedProcedure.query(async ({ ctx }) => {
    return sql`
      SELECT
        DATE(started_at) AS date,
        COUNT(*)::int AS plays,
        SUM(duration_listened_ms)::bigint AS total_ms
      FROM play_events
      WHERE user_id = ${ctx.userId}
        AND started_at >= NOW() - INTERVAL '7 days'
      GROUP BY date
      ORDER BY date
    `
  }),
})
