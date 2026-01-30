import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import type { StringValue } from 'ms'
import { prisma } from './prisma'

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || process.env.AUTH_SECRET || 'dev-secret'
const ACCESS_TTL = process.env.ACCESS_TOKEN_TTL || '15m'
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_DAYS || 30)

export function signAccessToken(payload: object) {
  return jwt.sign(payload, ACCESS_SECRET as string, { expiresIn: ACCESS_TTL as StringValue })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, ACCESS_SECRET as string)
}

export function makeRefreshToken() {
  return crypto.randomBytes(48).toString('hex')
}

export async function storeRefreshToken(userId: string, token: string) {
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  const expires = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 3600 * 1000)
  return prisma.refreshToken.create({ data: { userId, tokenHash: hash, expires } })
}

export async function findValidRefreshToken(token: string) {
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  const rt = await prisma.refreshToken.findUnique({ where: { tokenHash: hash } })
  if (!rt || rt.revoked || rt.expires < new Date()) return null
  return rt
}

export async function revokeRefreshTokenById(id: string) {
  return prisma.refreshToken.update({ where: { id }, data: { revoked: true } })
}

export async function rotateRefreshToken(oldId: string, userId: string) {
  // revoke old and create a new one
  await revokeRefreshTokenById(oldId)
  const newToken = makeRefreshToken()
  await storeRefreshToken(userId, newToken)
  return newToken
}
