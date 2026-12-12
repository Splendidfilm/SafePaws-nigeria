import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { calculateExpectedDelivery, getBiology } from '@/lib/breedingBiology'
import { BreedingMethod, PregnancyStatus } from '@/generated/prisma/enums'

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
  const damId = searchParams.get('damId')
  const statusParam = searchParams.get('status')

  let statusFilter: PregnancyStatus | undefined = undefined
  if (statusParam && Object.values(PregnancyStatus).includes(statusParam as PregnancyStatus)) {
    statusFilter = statusParam as PregnancyStatus
  }

  const records = await prisma.breedingRecord.findMany({
    where: {
      dam: {
        userId: session.user.id,
        ...(damId ? { id: damId } : {}),
      },
      ...(statusFilter ? { pregnancyStatus: statusFilter } : {}),
    },
    include: {
      dam: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
          group: { select: { id: true, name: true } },
        },
      },
      sire: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
        },
      },
      birthRecord: true,
    },
    orderBy: { breedingDate: 'desc' },
  })

  return NextResponse.json({ records })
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

  const damId = typeof body.damId === 'string' ? body.damId.trim() : ''
  const sireId = typeof body.sireId === 'string' && body.sireId.trim() ? body.sireId.trim() : null
  const sireName = typeof body.sireName === 'string' ? body.sireName.trim() : null
  const breedingDate = parseDate(body.breedingDate)
  const methodString = typeof body.method === 'string' ? body.method.trim() : 'NATURAL'
  const technicianName = typeof body.technicianName === 'string' ? body.technicianName.trim() : null
  const notes = typeof body.notes === 'string' ? body.notes.trim() : null
  const costNaira = typeof body.costNaira === 'number' && body.costNaira >= 0
    ? Math.round(body.costNaira)
    : typeof body.costNaira === 'string' && body.costNaira.trim() && !isNaN(Number(body.costNaira))
      ? Math.round(Number(body.costNaira))
      : null

  if (!damId) {
    return NextResponse.json({ message: 'Select a female animal (dam)' }, { status: 400 })
  }

  if (!breedingDate) {
    return NextResponse.json({ message: 'Valid breeding date required' }, { status: 400 })
  }

  const dam = await prisma.animal.findFirst({
    where: { id: damId, userId: session.user.id },
  })

  if (!dam) {
    return NextResponse.json({ message: 'Dam not found in your account' }, { status: 404 })
  }

  if (dam.sex === 'MALE') {
    return NextResponse.json({ message: 'Dam must be a female animal' }, { status: 400 })
  }

  // Validate internal sire if provided
  if (sireId) {
    const sire = await prisma.animal.findFirst({
      where: { id: sireId, userId: session.user.id },
    })
    if (!sire) {
      return NextResponse.json({ message: 'Selected sire not found in your account' }, { status: 404 })
    }
  }

  const method = Object.values(BreedingMethod).includes(methodString as BreedingMethod)
    ? (methodString as BreedingMethod)
    : BreedingMethod.NATURAL

  const bio = getBiology(dam.species)
  const gestationDays = bio.gestationDays
  const expectedDeliveryDate = calculateExpectedDelivery(breedingDate, dam.species)

  const record = await prisma.breedingRecord.create({
    data: {
      damId,
      sireId,
      sireName,
      breedingDate,
      method,
      technicianName: technicianName || null,
      pregnancyStatus: 'PENDING',
      gestationDays,
      expectedDeliveryDate,
      costNaira,
      notes: notes || null,
    },
    include: {
      dam: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
          group: { select: { id: true, name: true } },
        },
      },
      sire: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
        },
      },
    },
  })

  return NextResponse.json({ record }, { status: 201 })
}
