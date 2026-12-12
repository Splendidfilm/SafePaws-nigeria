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

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to view your animals.' }, { status: 401 })
  }

  const animals = await prisma.animal.findMany({
    where: { userId: session.user.id },
    include: {
      group: { select: { id: true, name: true } },
      _count: { select: { vaccinations: true, bookings: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Also return as 'pets' for backwards compatibility
  return NextResponse.json({ animals, pets: animals })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to add an animal.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter valid details.' }, { status: 400 })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  // Accept species or type (for backward compatibility)
  const rawSpecies = (typeof body.species === 'string' ? body.species : typeof body.type === 'string' ? body.type : '').toUpperCase()
  const breed = typeof body.breed === 'string' ? body.breed.trim() : ''
  const colour = typeof body.colour === 'string' ? body.colour.trim() : ''
  const weightKg = body.weightKg === '' || body.weightKg == null ? null : Number(body.weightKg)
  const allergies = typeof body.allergies === 'string' ? body.allergies.trim() : ''
  const medicalNotes = typeof body.medicalNotes === 'string' ? body.medicalNotes.trim() : ''

  // Identification
  const microchipId = typeof body.microchipId === 'string' ? body.microchipId.trim() : ''
  const earTagNumber = typeof body.earTagNumber === 'string' ? body.earTagNumber.trim() : ''
  const legBandNumber = typeof body.legBandNumber === 'string' ? body.legBandNumber.trim() : ''
  const tattooNumber = typeof body.tattooNumber === 'string' ? body.tattooNumber.trim() : ''
  const registrationNumber = typeof body.registrationNumber === 'string' ? body.registrationNumber.trim() : ''

  // Acquisition & Status
  const sex = typeof body.sex === 'string' && sexList.includes(body.sex.toUpperCase() as (typeof sexList)[number])
    ? (body.sex.toUpperCase() as (typeof sexList)[number])
    : null
  const acquisitionMethod = typeof body.acquisitionMethod === 'string' && acquisitionMethods.includes(body.acquisitionMethod.toUpperCase() as (typeof acquisitionMethods)[number])
    ? (body.acquisitionMethod.toUpperCase() as (typeof acquisitionMethods)[number])
    : null
  const acquisitionSource = typeof body.acquisitionSource === 'string' ? body.acquisitionSource.trim() : ''
  const status = typeof body.status === 'string' && animalStatuses.includes(body.status.toUpperCase() as (typeof animalStatuses)[number])
    ? (body.status.toUpperCase() as (typeof animalStatuses)[number])
    : 'ACTIVE'
  const statusNotes = typeof body.statusNotes === 'string' ? body.statusNotes.trim() : ''

  const dateOfBirth = parseDate(body.dateOfBirth)
  const acquisitionDate = parseDate(body.acquisitionDate)
  const statusDate = parseDate(body.statusDate)

  const groupId = typeof body.groupId === 'string' && body.groupId ? body.groupId : null

  if (name.length < 1 || name.length > 80) {
    return NextResponse.json({ message: 'Enter a name between 1 and 80 characters.' }, { status: 400 })
  }
  if (!speciesList.includes(rawSpecies as (typeof speciesList)[number])) {
    return NextResponse.json({ message: 'Choose a valid species or animal type.' }, { status: 400 })
  }
  if (weightKg !== null && (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 10000)) {
    return NextResponse.json({ message: 'Enter a valid weight in kilograms.' }, { status: 400 })
  }
  if (dateOfBirth && dateOfBirth > new Date()) {
    return NextResponse.json({ message: 'Date of birth cannot be in the future.' }, { status: 400 })
  }

  // Validate group if provided
  if (groupId) {
    const group = await prisma.animalGroup.findFirst({
      where: { id: groupId, userId: session.user.id },
      select: { id: true },
    })
    if (!group) return NextResponse.json({ message: 'The selected group does not exist.' }, { status: 400 })
  }

  const animal = await prisma.animal.create({
    data: {
      userId: session.user.id,
      groupId,
      name,
      species: rawSpecies as (typeof speciesList)[number],
      breed: breed || null,
      sex,
      dateOfBirth,
      colour: colour || null,
      weightKg,
      microchipId: microchipId || null,
      earTagNumber: earTagNumber || null,
      legBandNumber: legBandNumber || null,
      tattooNumber: tattooNumber || null,
      registrationNumber: registrationNumber || null,
      acquisitionMethod,
      acquisitionDate,
      acquisitionSource: acquisitionSource || null,
      status,
      statusDate,
      statusNotes: statusNotes || null,
      allergies: allergies || null,
      medicalNotes: medicalNotes || null,
    },
    include: {
      group: { select: { id: true, name: true } },
    },
  })

  // Return both 'animal' and 'pet' for backwards compatibility
  return NextResponse.json({ animal, pet: animal }, { status: 201 })
}
