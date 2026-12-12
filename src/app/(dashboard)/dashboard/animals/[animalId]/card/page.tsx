import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import PrintableHealthCard from '@/components/dashboard/animals/PrintableHealthCard'

interface PageProps {
  params: Promise<{
    animalId: string
  }>
}

export default async function AnimalCardPage({ params }: PageProps) {
  const session = await auth()
  const userId = session!.user.id

  const { animalId } = await params

  const animal = await prisma.animal.findFirst({
    where: {
      id: animalId,
      userId,
    },
    include: {
      group: { select: { name: true } },
      sire: { select: { name: true, breed: true } },
      dam: { select: { name: true, breed: true } },
      vaccinations: {
        include: {
          template: { select: { targetDisease: true } },
        },
        orderBy: { dateAdministered: 'desc' },
      },
      treatments: {
        orderBy: { datePerformed: 'desc' },
      },
    },
  })

  if (!animal) {
    notFound()
  }

  const serializedAnimal = {
    id: animal.id,
    name: animal.name,
    species: animal.species,
    breed: animal.breed,
    sex: animal.sex,
    dateOfBirth: animal.dateOfBirth ? animal.dateOfBirth.toISOString() : null,
    colour: animal.colour,
    weightKg: animal.weightKg,
    photoUrl: animal.photoUrl,
    microchipId: animal.microchipId,
    earTagNumber: animal.earTagNumber,
    legBandNumber: animal.legBandNumber,
    tattooNumber: animal.tattooNumber,
    registrationNumber: animal.registrationNumber,
    acquisitionMethod: animal.acquisitionMethod,
    allergies: animal.allergies,
    medicalNotes: animal.medicalNotes,
    group: animal.group,
    sire: animal.sire,
    dam: animal.dam,
    vaccinations: animal.vaccinations.map((v) => ({
      id: v.id,
      vaccineName: v.vaccineName,
      batchNumber: v.batchNumber,
      dateAdministered: v.dateAdministered.toISOString(),
      nextDueDate: v.nextDueDate ? v.nextDueDate.toISOString() : null,
      veterinarianName: v.veterinarianName,
      notes: v.notes,
      template: v.template,
    })),
    treatments: animal.treatments.map((t) => ({
      id: t.id,
      type: t.type,
      title: t.title,
      diagnosis: t.diagnosis,
      treatmentGiven: t.treatmentGiven,
      datePerformed: t.datePerformed.toISOString(),
      veterinarianName: t.veterinarianName,
      clinicName: t.clinicName,
      outcome: t.outcome,
    })),
  }

  const owner = {
    name: session!.user.name || 'SafePaws Registered Owner',
    email: session!.user.email,
  }

  return <PrintableHealthCard animal={serializedAnimal} owner={owner} />
}
