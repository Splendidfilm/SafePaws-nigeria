import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const speciesList = [
  'DOG', 'CAT', 'BIRD', 'RABBIT', 'GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH', 'OTHER'
] as const

const sexList = ['MALE', 'FEMALE', 'UNKNOWN'] as const
const acquisitionMethods = ['BORN_ON_FARM', 'PURCHASED', 'ADOPTED', 'RESCUED', 'GIFTED', 'OTHER'] as const
const animalStatuses = ['ACTIVE', 'SOLD', 'DECEASED', 'TRANSFERRED', 'LOST'] as const

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const trimmed = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null
  const date = new Date(`${trimmed}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

type RouteContext = { params: Promise<{ animalId: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { animalId } = await params

  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
    include: {
      group: { select: { id: true, name: true } },
      vaccinations: { orderBy: { dateAdministered: 'desc' } },
      _count: { select: { bookings: true } },
    },
  })

  if (!animal) return NextResponse.json({ message: 'Animal not found.' }, { status: 404 })
  return NextResponse.json({ animal, pet: animal })
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to update an animal.' }, { status: 401 })
  }
  const { animalId } = await params
  const existing = await prisma.animal.findFirst({ where: { id: animalId, userId: session.user.id } })
  if (!existing) return NextResponse.json({ message: 'Animal not found.' }, { status: 404 })

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter valid details.' }, { status: 400 })
  }

  const updateData: Record<string, unknown> = {}

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name || name.length > 80) return NextResponse.json({ message: 'Enter a valid name up to 80 characters.' }, { status: 400 })
    updateData.name = name
  }

  const rawSpecies = body.species !== undefined ? body.species : body.type
  if (rawSpecies !== undefined) {
    const species = typeof rawSpecies === 'string' ? rawSpecies.toUpperCase() : ''
    if (!speciesList.includes(species as (typeof speciesList)[number])) {
      return NextResponse.json({ message: 'Choose a valid species.' }, { status: 400 })
    }
    updateData.species = species
  }

  if (body.breed !== undefined) {
    const breed = typeof body.breed === 'string' ? body.breed.trim() : ''
    updateData.breed = breed || null
  }

  if (body.colour !== undefined) {
    const colour = typeof body.colour === 'string' ? body.colour.trim() : ''
    updateData.colour = colour || null
  }

  if (body.sex !== undefined) {
    const sex = typeof body.sex === 'string' ? body.sex.toUpperCase() : ''
    updateData.sex = sexList.includes(sex as (typeof sexList)[number]) ? sex : null
  }

  if (body.dateOfBirth !== undefined) {
    const date = parseDate(body.dateOfBirth)
    if (body.dateOfBirth && !date) return NextResponse.json({ message: 'Enter a valid date of birth.' }, { status: 400 })
    if (date && date > new Date()) return NextResponse.json({ message: 'Date of birth cannot be in the future.' }, { status: 400 })
    updateData.dateOfBirth = date
  }

  if (body.weightKg !== undefined) {
    const weight = body.weightKg === '' || body.weightKg == null ? null : Number(body.weightKg)
    if (weight !== null && (!Number.isFinite(weight) || weight <= 0 || weight > 10000)) {
      return NextResponse.json({ message: 'Enter a valid weight in kilograms.' }, { status: 400 })
    }
    updateData.weightKg = weight
  }

  for (const idField of ['microchipId', 'earTagNumber', 'legBandNumber', 'tattooNumber', 'registrationNumber'] as const) {
    if (body[idField] !== undefined) {
      const val = typeof body[idField] === 'string' ? body[idField].trim() : ''
      updateData[idField] = val || null
    }
  }

  if (body.acquisitionMethod !== undefined) {
    const method = typeof body.acquisitionMethod === 'string' ? body.acquisitionMethod.toUpperCase() : ''
    updateData.acquisitionMethod = acquisitionMethods.includes(method as (typeof acquisitionMethods)[number]) ? method : null
  }

  if (body.acquisitionDate !== undefined) {
    updateData.acquisitionDate = parseDate(body.acquisitionDate)
  }

  if (body.acquisitionSource !== undefined) {
    const src = typeof body.acquisitionSource === 'string' ? body.acquisitionSource.trim() : ''
    updateData.acquisitionSource = src || null
  }

  if (body.status !== undefined) {
    const st = typeof body.status === 'string' ? body.status.toUpperCase() : ''
    if (animalStatuses.includes(st as (typeof animalStatuses)[number])) {
      updateData.status = st
      if (st !== existing.status) {
        updateData.statusDate = new Date()
      }
    }
  }

  if (body.statusNotes !== undefined) {
    const notes = typeof body.statusNotes === 'string' ? body.statusNotes.trim() : ''
    updateData.statusNotes = notes || null
  }

  if (body.groupId !== undefined) {
    if (!body.groupId) {
      updateData.groupId = null
    } else {
      const group = await prisma.animalGroup.findFirst({
        where: { id: body.groupId as string, userId: session.user.id },
      })
      if (!group) return NextResponse.json({ message: 'Group not found.' }, { status: 400 })
      updateData.groupId = body.groupId
    }
  }

  for (const key of ['allergies', 'medicalNotes'] as const) {
    if (body[key] !== undefined) {
      const value = typeof body[key] === 'string' ? body[key].trim() : ''
      const limit = key === 'allergies' ? 1000 : 2000
      if (value.length > limit) return NextResponse.json({ message: 'Care detail is too long.' }, { status: 400 })
      updateData[key] = value || null
    }
  }

  const animal = await prisma.animal.update({
    where: { id: existing.id },
    data: updateData,
    include: {
      group: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ animal, pet: animal })
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to remove an animal.' }, { status: 401 })
  }
  const { animalId } = await params
  const animal = await prisma.animal.findFirst({
    where: { id: animalId, userId: session.user.id },
    include: { _count: { select: { bookings: true } } },
  })
  if (!animal) return NextResponse.json({ message: 'Animal not found.' }, { status: 404 })
  if (animal._count.bookings > 0) {
    return NextResponse.json({ message: 'Animals linked to a booking request cannot be removed.' }, { status: 409 })
  }
  await prisma.animal.delete({ where: { id: animal.id } })
  return NextResponse.json({ message: 'Animal profile removed.' })
}
