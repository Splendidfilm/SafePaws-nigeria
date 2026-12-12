import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAppUrl, hasEmailConfig, sendEmail } from '@/lib/email'
import { createOneTimeToken } from '@/lib/tokens'

const genericMessage = 'If an account exists for that email, a password reset link will be sent.'

export async function POST(request: Request) {
  let email = ''
  try {
    const body = await request.json()
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  } catch {
    return NextResponse.json({ message: genericMessage })
  }

  if (process.env.NODE_ENV === 'production' && !hasEmailConfig()) {
    return NextResponse.json({ message: 'Password reset is temporarily unavailable.' }, { status: 503 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: genericMessage })
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerified: true } })
  if (!user?.emailVerified || !hasEmailConfig()) return NextResponse.json({ message: genericMessage })

  const { token, tokenHash } = createOneTimeToken()
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } })
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  })

  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`
  try {
    await sendEmail({
      to: email,
      subject: 'Reset your SafePaws password',
      html: `<p>A password reset was requested for your SafePaws account.</p><p><a href="${resetUrl}">Choose a new password</a></p><p>This link expires in one hour. If you did not request this, you can ignore this email.</p>`,
      text: `Reset your SafePaws password: ${resetUrl}\nThis link expires in one hour.`,
    })
  } catch {
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } })
  }

  return NextResponse.json({ message: genericMessage })
}
