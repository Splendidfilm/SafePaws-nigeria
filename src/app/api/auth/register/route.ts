import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { getAppUrl, hasEmailConfig, sendEmail } from '@/lib/email'
import { createOneTimeToken } from '@/lib/tokens'

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter valid account details.' }, { status: 400 })
  }

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (fullName.length < 2 || fullName.length > 100) {
    return NextResponse.json({ message: 'Enter your full name.' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 })
  }
  if (phone.length > 30) {
    return NextResponse.json({ message: 'Phone number is too long.' }, { status: 400 })
  }
  if (password.length < 8 || password.length > 72 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json(
      { message: 'Use at least 8 characters with an uppercase letter and a number.' },
      { status: 400 },
    )
  }

  const emailDeliveryEnabled = hasEmailConfig()
  if (process.env.NODE_ENV === 'production' && !emailDeliveryEnabled) {
    return NextResponse.json(
      { message: 'Account verification is temporarily unavailable. Please try again later.' },
      { status: 503 },
    )
  }

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (existing) return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 409 })

  const { token, tokenHash } = createOneTimeToken()
  const passwordHash = await bcrypt.hash(password, 12)
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()

  try {
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phoneNumber: phone || null,
        passwordHash,
        role: adminEmail && email === adminEmail ? 'ADMIN' : 'CUSTOMER',
        emailVerified: emailDeliveryEnabled ? null : new Date(),
        ...(emailDeliveryEnabled
          ? {
              verificationTokens: {
                create: {
                  tokenHash,
                  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                },
              },
            }
          : {}),
      },
      select: { id: true },
    })

    if (emailDeliveryEnabled) {
      const verificationUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(token)}`
      try {
        await sendEmail({
          to: email,
          subject: 'Verify your SafePaws account',
          html: `<p>Confirm your email to finish creating your SafePaws account.</p><p><a href="${verificationUrl}">Verify email address</a></p><p>This link expires in 24 hours. If you did not create an account, you can ignore this email.</p>`,
          text: `Confirm your SafePaws account: ${verificationUrl}\nThis link expires in 24 hours.`,
        })
      } catch {
        await prisma.user.delete({ where: { id: user.id } })
        return NextResponse.json(
          { message: 'We could not send the verification email. Please try again shortly.' },
          { status: 503 },
        )
      }
    }

    return NextResponse.json(
      {
        message: emailDeliveryEnabled
          ? 'Check your email to verify your account.'
          : 'Your account is ready. Sign in to continue.',
        emailVerificationRequired: emailDeliveryEnabled,
      },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 409 })
    }
    console.error('Account creation failed:', error)
    return NextResponse.json({ message: 'Could not create your account. Please try again.' }, { status: 500 })
  }
}
