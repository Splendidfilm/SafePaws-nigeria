import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { ensureVaccinationTemplatesSeeded } from '@/lib/vaccinationTemplates'
import HealthHub from '@/components/dashboard/health/HealthHub'

export default async function HealthPage() {
  const session = await auth()
  const userId = session!.user.id

  // Pre-seed vaccination templates if not already done
  await ensureVaccinationTemplatesSeeded()

  const [animals, groups, templates, rawVaccinations, rawTreatments] = await Promise.all([
    prisma.animal.findMany({
      where: { userId },
      include: {
        group: { select: { id: true, name: true } },
        weightLogs: {
          orderBy: { recordedAt: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.animalGroup.findMany({
      where: { userId },
      include: {
        animals: {
          where: { status: 'ACTIVE' },
          select: { id: true, name: true, species: true },
        },
        _count: {
          select: { animals: true },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.vaccinationTemplate.findMany({
      orderBy: [
        { isCore: 'desc' },
        { recommendedAgeWeeks: 'asc' },
        { vaccineName: 'asc' },
      ],
    }),
    prisma.vaccination.findMany({
      where: { animal: { userId } },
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
        template: {
          select: {
            id: true,
            vaccineName: true,
            targetDisease: true,
            intervalMonths: true,
            isCore: true,
          },
        },
      },
      orderBy: [{ nextDueDate: 'asc' }, { dateAdministered: 'desc' }],
    }),
    prisma.treatment.findMany({
      where: { animal: { userId } },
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
      orderBy: [{ datePerformed: 'desc' }, { createdAt: 'desc' }],
    }),
  ])

  const hasLivestock = animals.some((a) =>
    ['GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH'].includes(a.species)
  )

  // Serialize dates for Client Component
  const serializedAnimals = animals.map((a) => ({
    id: a.id,
    name: a.name,
    species: a.species,
    breed: a.breed,
    photoUrl: a.photoUrl,
    weightKg: a.weightKg,
    earTagNumber: a.earTagNumber,
    microchipId: a.microchipId,
    colour: a.colour,
    allergies: a.allergies,
    medicalNotes: a.medicalNotes,
    dateOfBirth: a.dateOfBirth ? a.dateOfBirth.toISOString() : null,
    groupId: a.groupId,
    group: a.group,
  }))

  const serializedVaccinations = rawVaccinations.map((v) => ({
    id: v.id,
    animalId: v.animalId,
    templateId: v.templateId,
    vaccineName: v.vaccineName,
    batchNumber: v.batchNumber,
    costNaira: v.costNaira,
    dateAdministered: v.dateAdministered.toISOString(),
    nextDueDate: v.nextDueDate ? v.nextDueDate.toISOString() : null,
    veterinarianName: v.veterinarianName,
    notes: v.notes,
    animal: v.animal,
    template: v.template,
  }))

  const serializedTreatments = rawTreatments.map((t) => ({
    id: t.id,
    animalId: t.animalId,
    type: t.type,
    title: t.title,
    diagnosis: t.diagnosis,
    treatmentGiven: t.treatmentGiven,
    veterinarianName: t.veterinarianName,
    clinicName: t.clinicName,
    costNaira: t.costNaira,
    outcome: t.outcome,
    datePerformed: t.datePerformed.toISOString(),
    followUpDate: t.followUpDate ? t.followUpDate.toISOString() : null,
    followUpNotes: t.followUpNotes,
    animal: t.animal,
  }))

  const serializedWeights = animals.map((a) => ({
    id: a.id,
    name: a.name,
    species: a.species,
    breed: a.breed,
    weightKg: a.weightKg,
    weightLogs: a.weightLogs.map((wl) => ({
      id: wl.id,
      animalId: wl.animalId,
      weightKg: wl.weightKg,
      recordedAt: wl.recordedAt.toISOString(),
      notes: wl.notes,
    })),
  }))

  const serializedTemplates = templates.map((tmpl) => ({
    id: tmpl.id,
    species: tmpl.species,
    vaccineName: tmpl.vaccineName,
    description: tmpl.description,
    targetDisease: tmpl.targetDisease,
    recommendedAgeWeeks: tmpl.recommendedAgeWeeks,
    intervalMonths: tmpl.intervalMonths,
    isCore: tmpl.isCore,
    source: tmpl.source,
  }))

  return (
    <HealthHub
      initialAnimals={serializedAnimals}
      initialVaccinations={serializedVaccinations}
      initialTreatments={serializedTreatments}
      initialWeights={serializedWeights}
      templates={serializedTemplates}
      groups={groups}
      hasLivestock={hasLivestock}
    />
  )
}
