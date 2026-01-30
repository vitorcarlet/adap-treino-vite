import prisma from '@/lib/prisma'
import {
  findValidRefreshToken,
  makeRefreshToken,
  revokeRefreshTokenById,
  signAccessToken,
  storeRefreshToken,
} from '@/prisma/JWT'

import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const cookie = req.headers.get('cookie') || ''
  const match = cookie.match(/refreshToken=([^;]+)/)
  const supplied = match ? decodeURIComponent(match[1]) : null
  if (!supplied) return NextResponse.json({ ok: false }, { status: 401 })

  const rt = await findValidRefreshToken(supplied)
  if (!rt) return NextResponse.json({ ok: false }, { status: 401 })

  // rotate: revoke old and issue new
  await revokeRefreshTokenById(rt.id)
  const newToken = makeRefreshToken()
  await storeRefreshToken(rt.userId, newToken)

  // optional: update lastUsedAt
//   await prisma.refreshToken.update({ where: { id: rt.id }, data: { lastUsedAt: new Date() } })
  await prisma.

  // create access token payload
  const user = await prisma.user.findUnique({ where: { id: rt.userId } })
  const access = signAccessToken({ sub: user!.id, email: user!.email })

  // set new refresh cookie (httpOnly, secure, sameSite)
  const res = NextResponse.json({ ok: true, accessToken: access })
  res.headers.append(
    'Set-Cookie',
    `refreshToken=${encodeURIComponent(newToken)}; HttpOnly; Path=/; Max-Age=${30 * 24 * 3600}; Secure; SameSite=Lax`
  )
  return res
}
