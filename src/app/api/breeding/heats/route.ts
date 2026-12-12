import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { calculateNextExpectedHeat } from '@/lib/breedingBiology'
import { HeatStatus } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const animalId = searchParams.get('animalId')

  const heatLogs = await prisma.heatLog.findMany({
    where: {
      animal: {
        userId: session.user.id,
        ...(animalId ? { id: animalId } : {}),
      },
    },
    include: {
      animal: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          sex: true,
          group: { select: { name: true } },
        },
      },
    },
    orderBy: { startDate: 'desc' },
  })

  return NextResponse.json({ heatLogs })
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
    return NextResponse.json({ message: 'Invalid payload' }, { status: 400 })
  }

  const animalId = typeof body.animalId === 'string' ? body.animalId.trim() : ''
  const signsObserved = typeof body.signsObserved === 'string' ? body.signsObserved.trim() : ''
  const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
  const startDate = parseDate(body.startDate)
  const endDate = body.endDate ? parseDate(body.endDate) : null

  if (!animalId) {
    return NextResponse.json({ message: 'Select an animal' }, { status: 400 })
  }

  if (!startDate) {
    return NextResponse.json({ message: 'Valid start date required' }, { status: 400 })
  }

  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
  })

  if (!animal) {
    return NextResponse.json({ message: 'Animal not found in your account' }, { status: 404 })
  }

  if (animal.sex === 'MALE') {
    return NextResponse.json({ message: 'Heat cycles can only be logged for female animals' }, { status: 400 })
  }

  // Calculate predicted next heat date
  const nextExpectedHeat = calculateNextExpectedHeat(startDate, animal.species)

  const heatLog = await prisma.heatLog.create({
    data: {
      animalId,
      startDate,
      endDate,
      signsObserved: signsObserved || null,
      nextExpectedHeat,
      status: 'ACTIVE',
      notes: notes || null,
    },
    include: {
      animal: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          sex: true,
          group: { select: { name: true } },
        },
      },
    },
  })

  return NextResponse.json({ heatLog }, { status: 201 })
}
