import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { sql, redis } from '../db/client.js'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? 'dev_secret')
const JWT_REFRESH_SECRET = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET ?? 'dev_refresh')
const ACCESS_TTL = 15 * 60        // 15 min
const REFRESH_TTL = 30 * 24 * 3600 // 30 days

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export async function signAccessToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL}s`)
    .sign(JWT_SECRET)
}

export async function signRefreshToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TTL}s`)
    .sign(JWT_REFRESH_SECRET)
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, JWT_SECRET)
  return payload.sub as string
}

export async function verifyRefreshToken(token: string) {
  const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET)
  return payload.sub as string
}

export async function storeRefreshToken(userId: string, token: string) {
  const expiresAt = new Date(Date.now() + REFRESH_TTL * 1000)
  await sql`
    INSERT INTO refresh_tokens (user_id, token, expires_at)
    VALUES (${userId}, ${token}, ${expiresAt})
  `
}

export async function revokeRefreshToken(token: string) {
  await sql`DELETE FROM refresh_tokens WHERE token = ${token}`
  await redis.del(`refresh:${token}`)
}

export async function isRefreshTokenValid(token: string): Promise<boolean> {
  const cached = await redis.get(`refresh:${token}`)
  if (cached === 'invalid') return false

  const [row] = await sql`
    SELECT id FROM refresh_tokens
    WHERE token = ${token} AND expires_at > now()
  `
  return !!row
}
