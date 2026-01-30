import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  findValidRefreshToken,
  makeRefreshToken,
  rotateRefreshToken,
  signAccessToken,
  storeRefreshToken,
} from '@/lib/tokens'
import { NextResponse } from 'next/server'

// POST /api/auth/refresh -> rotate and return new access token
export async function POST(req: Request) {
  try {
    const cookie = req.headers.get('cookie') || ''
    const match = cookie.match(/refreshToken=([^;]+)/)
    const supplied = match ? decodeURIComponent(match[1]) : null
    if (!supplied) return NextResponse.json({ ok: false }, { status: 401 })

    const rt = await findValidRefreshToken(supplied)
    if (!rt) return NextResponse.json({ ok: false }, { status: 401 })

    // rotate: revoke old and issue new
    await rotateRefreshToken(rt.id, rt.userId)
    const newToken = makeRefreshToken()
    await storeRefreshToken(rt.userId, newToken)

    // update lastUsedAt for old (optional)
    await prisma.refreshToken.update({ where: { id: rt.id }, data: { lastUsedAt: new Date() } })

    const user = await prisma.user.findUnique({ where: { id: rt.userId } })
    const access = signAccessToken({ sub: user!.id, email: user!.email })

    const res = NextResponse.json({ ok: true, accessToken: access })
    res.headers.append(
      'Set-Cookie',
      `refreshToken=${encodeURIComponent(newToken)}; HttpOnly; Path=/; Max-Age=${30 * 24 * 3600}; Secure; SameSite=Lax`
    )
    return res
  } catch (err) {
    console.error('refresh error', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

// PUT /api/auth/refresh -> issue a refresh token for the current session
export async function PUT() {
  try {
    const session = await auth()
    if (!session || !session.user) return NextResponse.json({ ok: false }, { status: 401 })

    const token = makeRefreshToken()
    await storeRefreshToken(session.user.id as string, token)

    const res = NextResponse.json({ ok: true })
    res.headers.append(
      'Set-Cookie',
      `refreshToken=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${30 * 24 * 3600}; Secure; SameSite=Lax`
    )
    return res
  } catch (err) {
    console.error('issue refresh error', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

// DELETE /api/auth/refresh -> revoke refresh token (logout)
export async function DELETE(req: Request) {
  try {
    const cookie = req.headers.get('cookie') || ''
    const match = cookie.match(/refreshToken=([^;]+)/)
    const supplied = match ? decodeURIComponent(match[1]) : null
    if (supplied) {
      const hash = (await import('crypto')).createHash('sha256').update(supplied).digest('hex')
      await prisma.refreshToken.updateMany({ where: { tokenHash: hash }, data: { revoked: true } })
    }

    const res = NextResponse.json({ ok: true })
    res.headers.append(
      'Set-Cookie',
      `refreshToken=; HttpOnly; Path=/; Max-Age=0; Secure; SameSite=Lax`
    )
    return res
  } catch (err) {
    console.error('revoke error', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
