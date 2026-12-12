import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { TreatmentType } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to view treatments.' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const animalIdParam = searchParams.get('animalId')
  const typeParam = searchParams.get('type')

  let typeFilter: TreatmentType | undefined = undefined
  if (typeParam && Object.values(TreatmentType).includes(typeParam as TreatmentType)) {
    typeFilter = typeParam as TreatmentType
  }

  const treatments = await prisma.treatment.findMany({
    where: {
      animal: {
        userId: session.user.id,
        ...(animalIdParam ? { id: animalIdParam } : {}),
      },
      ...(typeFilter ? { type: typeFilter } : {}),
    },
    include: {
      animal: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          groupId: true,
          group: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: [
      { datePerformed: 'desc' },
      { createdAt: 'desc' },
    ],
  })

  return NextResponse.json({ treatments })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to record a treatment.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid treatment payload.' }, { status: 400 })
  }

  const animalId = typeof body.animalId === 'string' ? body.animalId.trim() : ''
  const typeString = typeof body.type === 'string' ? body.type.trim() : 'OTHER'
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const diagnosis = typeof body.diagnosis === 'string' ? body.diagnosis.trim() : ''
  const treatmentGiven = typeof body.treatmentGiven === 'string' ? body.treatmentGiven.trim() : ''
  const veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() : ''
  const clinicName = typeof body.clinicName === 'string' ? body.clinicName.trim() : ''
  const outcome = typeof body.outcome === 'string' ? body.outcome.trim() : ''
  const followUpNotes = typeof body.followUpNotes === 'string' ? body.followUpNotes.trim() : ''

  const datePerformed = parseDate(body.datePerformed)
  const followUpDate = body.followUpDate ? parseDate(body.followUpDate) : null

  const costNaira = typeof body.costNaira === 'number' && Number.isFinite(body.costNaira) && body.costNaira >= 0
    ? Math.round(body.costNaira)
    : typeof body.costNaira === 'string' && body.costNaira.trim() && !isNaN(Number(body.costNaira))
      ? Math.round(Number(body.costNaira))
      : null

  if (!animalId) {
    return NextResponse.json({ message: 'Select an animal for this treatment.' }, { status: 400 })
  }

  if (!Object.values(TreatmentType).includes(typeString as TreatmentType)) {
    return NextResponse.json({ message: 'Select a valid treatment type.' }, { status: 400 })
  }
  const type = typeString as TreatmentType

  if (!title || title.length > 150) {
    return NextResponse.json({ message: 'Enter a treatment title up to 150 characters.' }, { status: 400 })
  }

  const todayInLagos = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  if (!datePerformed || (body.datePerformed as string) > todayInLagos) {
    return NextResponse.json({ message: 'Enter a valid date the treatment was performed.' }, { status: 400 })
  }

  if (body.followUpDate && !followUpDate) {
    return NextResponse.json({ message: 'Enter a valid follow-up date.' }, { status: 400 })
  }

  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
    select: { id: true },
  })
  if (!animal) {
    return NextResponse.json({ message: 'That animal is not in your account.' }, { status: 404 })
  }

  const treatment = await prisma.treatment.create({
    data: {
      animalId,
      type,
      title,
      diagnosis: diagnosis || null,
      treatmentGiven: treatmentGiven || null,
      veterinarianName: veterinarianName || null,
      clinicName: clinicName || null,
      costNaira,
      outcome: outcome || null,
      datePerformed,
      followUpDate,
      followUpNotes: followUpNotes || null,
    },
    include: {
      animal: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          groupId: true,
          group: { select: { id: true, name: true } },
        },
      },
    },
  })

  return NextResponse.json({ treatment }, { status: 201 })
}
