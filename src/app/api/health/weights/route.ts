import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to view weight logs.' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const animalId = searchParams.get('animalId')

  if (!animalId) {
    return NextResponse.json({ message: 'Animal ID is required.' }, { status: 400 })
  }

  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
    select: { id: true, name: true, species: true, weightKg: true },
  })
  if (!animal) {
    return NextResponse.json({ message: 'Animal not found in your account.' }, { status: 404 })
  }

  const weightLogs = await prisma.weightLog.findMany({
    where: { animalId },
    orderBy: { recordedAt: 'asc' },
  })

  return NextResponse.json({ animal, weightLogs })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to record weight.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid weight payload.' }, { status: 400 })
  }

  const animalId = typeof body.animalId === 'string' ? body.animalId.trim() : ''
  const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
  const recordedAt = parseDate(body.recordedAt)

  const weightKg = typeof body.weightKg === 'number' && Number.isFinite(body.weightKg) && body.weightKg > 0
    ? Number(body.weightKg.toFixed(2))
    : typeof body.weightKg === 'string' && body.weightKg.trim() && !isNaN(Number(body.weightKg)) && Number(body.weightKg) > 0
      ? Number(Number(body.weightKg).toFixed(2))
      : null

  if (!animalId) {
    return NextResponse.json({ message: 'Select an animal.' }, { status: 400 })
  }

  if (weightKg === null || weightKg <= 0 || weightKg > 2000) {
    return NextResponse.json({ message: 'Enter a valid weight between 0.01 kg and 2,000 kg.' }, { status: 400 })
  }

  const todayInLagos = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  if (!recordedAt || (body.recordedAt as string) > todayInLagos) {
    return NextResponse.json({ message: 'Enter a valid date the weight was taken.' }, { status: 400 })
  }

  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
    select: { id: true },
  })
  if (!animal) {
    return NextResponse.json({ message: 'That animal is not in your account.' }, { status: 404 })
  }

  // Create weight log and update current animal weightKg
  const [weightLog] = await prisma.$transaction([
    prisma.weightLog.create({
      data: {
        animalId,
        weightKg,
        recordedAt,
        notes: notes || null,
      },
    }),
    prisma.animal.update({
      where: { id: animalId },
      data: { weightKg },
    }),
  ])

  return NextResponse.json({ weightLog }, { status: 201 })
}
