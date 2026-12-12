import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ message: 'Sign in to update your profile.' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter valid profile details.' }, { status: 400 })
  }
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : ''
  if (fullName.length < 2 || fullName.length > 100) {
    return NextResponse.json({ message: 'Enter your full name.' }, { status: 400 })
  }
  if (phoneNumber.length > 30) {
    return NextResponse.json({ message: 'Phone number is too long.' }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { fullName, phoneNumber: phoneNumber || null },
    select: { fullName: true, phoneNumber: true },
  })
  return NextResponse.json({ user })
}
