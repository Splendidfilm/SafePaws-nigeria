import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const groups = await prisma.animalGroup.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { animals: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ groups })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''

  if (!name || name.length > 80) {
    return NextResponse.json({ message: 'Enter a group name between 1 and 80 characters.' }, { status: 400 })
  }
  if (description.length > 500) {
    return NextResponse.json({ message: 'Description is too long.' }, { status: 400 })
  }

  const group = await prisma.animalGroup.create({
    data: {
      userId: session.user.id,
      name,
      description: description || null,
    },
    include: {
      _count: { select: { animals: true } },
    },
  })

  return NextResponse.json({ group }, { status: 201 })
}
