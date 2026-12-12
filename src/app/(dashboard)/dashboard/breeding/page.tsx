import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import BreedingHub from '@/components/dashboard/breeding/BreedingHub'

export default async function BreedingPage() {
  const session = await auth()
  const userId = session!.user.id

  const [animals, rawHeats, rawBreedings, rawBirths] = await Promise.all([
    prisma.animal.findMany({
      where: { userId, status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        species: true,
        sex: true,
        breed: true,
        groupId: true,
        photoUrl: true,
      },
      orderBy: { name: 'asc' },
    }),
    prisma.heatLog.findMany({
      where: {
        animal: { userId },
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
    }),
    prisma.breedingRecord.findMany({
      where: {
        dam: { userId },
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
        birthRecord: {
          include: {
            dam: {
              select: {
                id: true,
                name: true,
                species: true,
              },
            },
          },
        },
      },
      orderBy: { breedingDate: 'desc' },
    }),
    prisma.birthRecord.findMany({
      where: {
        dam: { userId },
      },
      include: {
        dam: {
          select: {
            id: true,
            name: true,
            species: true,
          },
        },
      },
      orderBy: { birthDate: 'desc' },
    }),
  ])

  const hasLivestock = animals.some((a) =>
    ['GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH'].includes(a.species)
  )

  // Serialize dates to ISO string for Client Component hydration
  const serializedHeats = rawHeats.map((h) => ({
    id: h.id,
    animalId: h.animalId,
    startDate: h.startDate.toISOString(),
    endDate: h.endDate ? h.endDate.toISOString() : null,
    signsObserved: h.signsObserved,
    nextExpectedHeat: h.nextExpectedHeat ? h.nextExpectedHeat.toISOString() : null,
    status: h.status,
    notes: h.notes,
    animal: h.animal,
  }))

  const serializedBreedings = rawBreedings.map((b) => ({
    id: b.id,
    damId: b.damId,
    sireId: b.sireId,
    sireName: b.sireName,
    breedingDate: b.breedingDate.toISOString(),
    method: b.method,
    technicianName: b.technicianName,
    pregnancyStatus: b.pregnancyStatus,
    gestationDays: b.gestationDays,
    expectedDeliveryDate: b.expectedDeliveryDate ? b.expectedDeliveryDate.toISOString() : null,
    actualDeliveryDate: b.actualDeliveryDate ? b.actualDeliveryDate.toISOString() : null,
    costNaira: b.costNaira,
    notes: b.notes,
    dam: b.dam,
    sire: b.sire,
    birthRecord: b.birthRecord
      ? {
          id: b.birthRecord.id,
          damId: b.birthRecord.damId,
          breedingRecordId: b.birthRecord.breedingRecordId,
          birthDate: b.birthRecord.birthDate.toISOString(),
          totalBorn: b.birthRecord.totalBorn,
          bornAlive: b.birthRecord.bornAlive,
          stillborn: b.birthRecord.stillborn,
          malesCount: b.birthRecord.malesCount,
          femalesCount: b.birthRecord.femalesCount,
          deliveryNotes: b.birthRecord.deliveryNotes,
          veterinarianName: b.birthRecord.veterinarianName,
          dam: b.birthRecord.dam,
        }
      : null,
  }))

  const serializedBirths = rawBirths.map((br) => ({
    id: br.id,
    damId: br.damId,
    breedingRecordId: br.breedingRecordId,
    birthDate: br.birthDate.toISOString(),
    totalBorn: br.totalBorn,
    bornAlive: br.bornAlive,
    stillborn: br.stillborn,
    malesCount: br.malesCount,
    femalesCount: br.femalesCount,
    deliveryNotes: br.deliveryNotes,
    veterinarianName: br.veterinarianName,
    dam: br.dam,
  }))

  const animalOptions = animals.map((a) => ({
    id: a.id,
    name: a.name,
    species: a.species,
    sex: a.sex,
    breed: a.breed,
    groupId: a.groupId,
  }))

  return (
    <BreedingHub
      initialHeats={serializedHeats}
      initialBreedings={serializedBreedings}
      initialBirths={serializedBirths}
      animals={animalOptions}
      hasLivestock={hasLivestock}
    />
  )
}
