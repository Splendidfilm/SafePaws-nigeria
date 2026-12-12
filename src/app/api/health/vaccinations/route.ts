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
  if (!session?.user?.id) return NextResponse.json({ message: 'Sign in to view vaccination records.' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const animalIdParam = searchParams.get('animalId')

  const vaccinations = await prisma.vaccination.findMany({
    where: {
      animal: {
        userId: session.user.id,
        ...(animalIdParam ? { id: animalIdParam } : {}),
      },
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
      template: true,
    },
    orderBy: [{ nextDueDate: 'asc' }, { dateAdministered: 'desc' }],
  })

  // Add pet alias for backwards compatibility
  const mapped = vaccinations.map((v) => ({
    ...v,
    pet: v.animal ? { ...v.animal, type: v.animal.species } : null,
  }))

  return NextResponse.json({ vaccinations: mapped })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ message: 'Sign in to add a vaccination record.' }, { status: 401 })

  let body: Record<string, unknown>
  try { body = await request.json() } catch {
    return NextResponse.json({ message: 'Enter valid vaccination details.' }, { status: 400 })
  }
  const animalId = typeof body.animalId === 'string' && body.animalId
    ? body.animalId
    : typeof body.petId === 'string'
      ? body.petId
      : ''
  const templateId = typeof body.templateId === 'string' && body.templateId.trim() ? body.templateId.trim() : null
  const vaccineName = typeof body.vaccineName === 'string' ? body.vaccineName.trim() : ''
  const batchNumber = typeof body.batchNumber === 'string' ? body.batchNumber.trim() : null
  const veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() : ''
  const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
  const dateAdministered = parseDate(body.dateAdministered)
  const nextDueDate = body.nextDueDate ? parseDate(body.nextDueDate) : null
  const costNaira = typeof body.costNaira === 'number' && Number.isFinite(body.costNaira) && body.costNaira >= 0
    ? Math.round(body.costNaira)
    : typeof body.costNaira === 'string' && body.costNaira.trim() && !isNaN(Number(body.costNaira))
      ? Math.round(Number(body.costNaira))
      : null

  if (!animalId) return NextResponse.json({ message: 'Select an animal.' }, { status: 400 })
  if (!vaccineName || vaccineName.length > 100) return NextResponse.json({ message: 'Enter a vaccine name up to 100 characters.' }, { status: 400 })
  const todayInLagos = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  if (!dateAdministered || (body.dateAdministered as string) > todayInLagos) return NextResponse.json({ message: 'Enter a valid date the vaccine was administered.' }, { status: 400 })
  if (body.nextDueDate && !nextDueDate) return NextResponse.json({ message: 'Enter a valid next due date.' }, { status: 400 })
  if (veterinarianName.length > 100 || notes.length > 1000) return NextResponse.json({ message: 'A vaccination detail is too long.' }, { status: 400 })

  const animal = await prisma.animal.findFirst({ where: { id: animalId, userId: session.user.id }, select: { id: true } })
  if (!animal) return NextResponse.json({ message: 'That animal is not in your account.' }, { status: 404 })

  const vaccination = await prisma.vaccination.create({
    data: {
      animalId,
      templateId,
      vaccineName,
      batchNumber,
      costNaira,
      dateAdministered,
      nextDueDate,
      veterinarianName: veterinarianName || null,
      notes: notes || null,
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
      template: true,
    },
  })

  return NextResponse.json({
    vaccination: {
      ...vaccination,
      pet: { ...vaccination.animal, type: vaccination.animal.species },
    },
  }, { status: 201 })
}
