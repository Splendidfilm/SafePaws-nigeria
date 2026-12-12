import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Species } from '@/generated/prisma/enums'
import { ensureVaccinationTemplatesSeeded } from '@/lib/vaccinationTemplates'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to access vaccination schedules.' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const speciesParam = searchParams.get('species')

  try {
    await ensureVaccinationTemplatesSeeded()

    let speciesFilter: Species | undefined = undefined
    if (speciesParam && Object.values(Species).includes(speciesParam as Species)) {
      speciesFilter = speciesParam as Species
    }

    const templates = await prisma.vaccinationTemplate.findMany({
      where: speciesFilter ? { species: speciesFilter } : undefined,
      orderBy: [
        { isCore: 'desc' },
        { recommendedAgeWeeks: 'asc' },
        { vaccineName: 'asc' },
      ],
    })

    return NextResponse.json({ templates })
  } catch (error) {
    console.error('Error fetching vaccination templates:', error)
    return NextResponse.json({ message: 'Failed to load vaccination templates.' }, { status: 500 })
  }
}
