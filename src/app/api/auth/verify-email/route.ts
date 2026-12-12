import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashOneTimeToken } from '@/lib/tokens'

export async function POST(request: Request) {
  let token = ''
  try {
    const body = await request.json()
    token = typeof body.token === 'string' ? body.token : ''
  } catch {
    return NextResponse.json({ message: 'This verification link is invalid.' }, { status: 400 })
  }
  if (!token || token.length > 200) {
    return NextResponse.json({ message: 'This verification link is invalid.' }, { status: 400 })
  }

  const verification = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashOneTimeToken(token) },
    select: { id: true, userId: true, expiresAt: true },
  })
  if (!verification || verification.expiresAt <= new Date()) {
    if (verification) await prisma.verificationToken.delete({ where: { id: verification.id } })
    return NextResponse.json({ message: 'This verification link has expired or was already used.' }, { status: 400 })
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: verification.userId }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { userId: verification.userId } }),
  ])
  return NextResponse.json({ message: 'Your email is verified. You can now sign in.' })
}
