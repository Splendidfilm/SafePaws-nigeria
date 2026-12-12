import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { hashOneTimeToken } from '@/lib/tokens'

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'This reset link is invalid.' }, { status: 400 })
  }

  const token = typeof body.token === 'string' ? body.token : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (!token || token.length > 200) {
    return NextResponse.json({ message: 'This reset link is invalid.' }, { status: 400 })
  }
  if (password.length < 8 || password.length > 72 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json(
      { message: 'Use at least 8 characters with an uppercase letter and a number.' },
      { status: 400 },
    )
  }

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashOneTimeToken(token) },
    select: { id: true, userId: true, expiresAt: true },
  })
  if (!resetToken || resetToken.expiresAt <= new Date()) {
    if (resetToken) await prisma.passwordResetToken.delete({ where: { id: resetToken.id } })
    return NextResponse.json({ message: 'This reset link has expired or was already used.' }, { status: 400 })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.$transaction([
    prisma.user.update({ where: { id: resetToken.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: resetToken.userId } }),
  ])
  return NextResponse.json({ message: 'Your password has been changed. You can sign in now.' })
}
