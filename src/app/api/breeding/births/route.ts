import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { PregnancyStatus, AcquisitionMethod, Sex } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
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
  const breedingRecordId = typeof body.breedingRecordId === 'string' && body.breedingRecordId.trim()
    ? body.breedingRecordId.trim()
    : null
  const birthDate = parseDate(body.birthDate)
  const totalBorn = typeof body.totalBorn === 'number' && body.totalBorn >= 1 ? body.totalBorn : 1
  const bornAlive = typeof body.bornAlive === 'number' && body.bornAlive >= 0 ? body.bornAlive : totalBorn
  const stillborn = typeof body.stillborn === 'number' && body.stillborn >= 0 ? body.stillborn : 0
  const malesCount = typeof body.malesCount === 'number' && body.malesCount >= 0 ? body.malesCount : 0
  const femalesCount = typeof body.femalesCount === 'number' && body.femalesCount >= 0 ? body.femalesCount : 0
  const deliveryNotes = typeof body.deliveryNotes === 'string' ? body.deliveryNotes.trim() : null
  const veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() : null
  const autoCreateOffspring = Boolean(body.autoCreateOffspring)
  const offspringNames = Array.isArray(body.offspringNames) ? (body.offspringNames as string[]) : []

  if (!damId) {
    return NextResponse.json({ message: 'Dam is required' }, { status: 400 })
  }

  if (!birthDate) {
    return NextResponse.json({ message: 'Valid birth date required' }, { status: 400 })
  }

  const dam = await prisma.animal.findFirst({
    where: { id: damId, userId: session.user.id },
  })

  if (!dam) {
    return NextResponse.json({ message: 'Dam not found in your account' }, { status: 404 })
  }

  let sireId: string | null = null
  if (breedingRecordId) {
    const breeding = await prisma.breedingRecord.findFirst({
      where: { id: breedingRecordId, damId },
    })
    if (breeding) {
      sireId = breeding.sireId
    }
  }

  // Execute in transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create BirthRecord
    const birthRecord = await tx.birthRecord.create({
      data: {
        damId,
        breedingRecordId,
        birthDate,
        totalBorn,
        bornAlive,
        stillborn,
        malesCount,
        femalesCount,
        deliveryNotes,
        veterinarianName,
      },
    })

    // 2. If connected to a BreedingRecord, mark it DELIVERED
    if (breedingRecordId) {
      await tx.breedingRecord.update({
        where: { id: breedingRecordId },
        data: {
          pregnancyStatus: PregnancyStatus.DELIVERED,
          actualDeliveryDate: birthDate,
        },
      })
    }

    // 3. Optional: Create individual Animal records for bornAlive offspring
    const createdOffspring: { id: string; name: string }[] = []
    if (autoCreateOffspring && bornAlive > 0) {
      for (let i = 0; i < bornAlive; i++) {
        const customName = offspringNames[i]?.trim()
        const defaultName = `${dam.name} Offspring #${i + 1}`
        const offspringSex: Sex = i < malesCount ? Sex.MALE : i < malesCount + femalesCount ? Sex.FEMALE : Sex.UNKNOWN

        const baby = await tx.animal.create({
          data: {
            userId: session.user.id,
            name: customName || defaultName,
            species: dam.species,
            breed: dam.breed,
            sex: offspringSex,
            dateOfBirth: birthDate,
            damId: dam.id,
            sireId,
            groupId: dam.groupId,
            acquisitionMethod: AcquisitionMethod.BORN_ON_FARM,
            acquisitionDate: birthDate,
            status: 'ACTIVE',
          },
          select: { id: true, name: true },
        })
        createdOffspring.push(baby)
      }
    }

    return { birthRecord, createdOffspring }
  })

  return NextResponse.json({
    success: true,
    birthRecord: result.birthRecord,
    createdOffspringCount: result.createdOffspring.length,
    offspring: result.createdOffspring,
  }, { status: 201 })
}
