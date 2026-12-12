import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { generateSeasonalAdviceWithGemini } from '@/lib/gemini'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Sign in to access AI care insights.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const animalId = searchParams.get('animalId')

    if (!animalId) {
      return NextResponse.json({ message: 'Animal ID is required.' }, { status: 400 })
    }

    const animal = await prisma.animal.findFirst({
      where: { id: animalId, userId: session.user.id },
      select: {
        id: true,
        name: true,
        species: true,
        breed: true,
        dateOfBirth: true,
        weightKg: true,
      },
    })

    if (!animal) {
      return NextResponse.json({ message: 'Animal record not found.' }, { status: 404 })
    }

    // Calculate age in months if dateOfBirth is recorded
    let ageMonths: number | null = null
    if (animal.dateOfBirth) {
      const now = new Date()
      const diffMs = now.getTime() - new Date(animal.dateOfBirth).getTime()
      ageMonths = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24 * 30.44)))
    }

    const advice = await generateSeasonalAdviceWithGemini({
      species: animal.species,
      breed: animal.breed,
      ageMonths,
      weightKg: animal.weightKg,
      region: 'Nigeria',
    })

    if (!advice) {
      return NextResponse.json({ message: 'Could not generate care advice at this time.' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      animalName: animal.name,
      species: animal.species,
      advice,
    })
  } catch (error: any) {
    console.error('Error in AI care-insights route:', error)
    return NextResponse.json(
      { message: error.message || 'Failed to generate seasonal care advice.' },
      { status: 500 }
    )
  }
}
