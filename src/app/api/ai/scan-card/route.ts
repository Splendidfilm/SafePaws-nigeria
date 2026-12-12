import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { analyzeVetCardWithGemini } from '@/lib/gemini'
import { Species } from '@/generated/prisma/enums'

export const dynamic = 'force-dynamic'
export const maxDuration = 30 // Allow up to 30s for vision processing if on serverless

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Sign in to scan veterinary cards.' }, { status: 401 })
    }

    let imageBase64 = ''
    let mimeType = 'image/jpeg'
    let animalId = ''
    let speciesHint = ''

    const contentType = request.headers.get('content-type') || ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('image') as File | null
      animalId = (formData.get('animalId') as string) || ''
      speciesHint = (formData.get('species') as string) || ''

      if (!file) {
        return NextResponse.json({ message: 'No image file provided.' }, { status: 400 })
      }

      mimeType = file.type || 'image/jpeg'
      const arrayBuffer = await file.arrayBuffer()
      imageBase64 = Buffer.from(arrayBuffer).toString('base64')
    } else {
      const body = await request.json()
      imageBase64 = body.imageBase64 || ''
      mimeType = body.mimeType || 'image/jpeg'
      animalId = body.animalId || ''
      speciesHint = body.species || ''
    }

    if (!imageBase64) {
      return NextResponse.json({ message: 'Image data is required.' }, { status: 400 })
    }

    // Load target animal if specified to get exact species and templates
    let animal = null
    if (animalId) {
      animal = await prisma.animal.findFirst({
        where: { id: animalId, userId: session.user.id },
      })
      if (animal) {
        speciesHint = animal.species
      }
    }

    // Query relevant templates for this species
    let templates: { id: string; vaccineName: string; intervalMonths: number | null; isCore: boolean }[] = []
    if (speciesHint) {
      templates = await prisma.vaccinationTemplate.findMany({
        where: { species: speciesHint as Species },
        select: { id: true, vaccineName: true, intervalMonths: true, isCore: true },
      })
    }

    // Call Gemini Multimodal OCR
    const scanResult = await analyzeVetCardWithGemini({
      imageBase64,
      mimeType,
      speciesHint: speciesHint || 'ANIMAL',
      knownTemplates: templates,
    })

    if (!scanResult) {
      return NextResponse.json(
        { message: 'Could not extract vaccination records from the image. Please ensure the photo is clear and well-lit.' },
        { status: 422 }
      )
    }

    // Smart Post-Processing & Template Matching
    const processedVaccinations = (scanResult.vaccinations || []).map((v) => {
      let matchedTemplate = null

      // Match against database templates by name or normalized name
      if (templates.length > 0) {
        matchedTemplate =
          templates.find(
            (t) =>
              t.vaccineName.toLowerCase() === (v.normalizedTemplateName || '').toLowerCase() ||
              t.vaccineName.toLowerCase() === v.vaccineName.toLowerCase()
          ) ||
          templates.find(
            (t) =>
              t.vaccineName.toLowerCase().includes(v.vaccineName.toLowerCase()) ||
              v.vaccineName.toLowerCase().includes(t.vaccineName.toLowerCase())
          )
      }

      // If nextDueDate is missing but we have an admin date and interval, compute it
      let calculatedDueDate = v.nextDueDate
      if (!calculatedDueDate && v.dateAdministered && matchedTemplate?.intervalMonths) {
        const adminDate = new Date(v.dateAdministered)
        if (!isNaN(adminDate.getTime())) {
          adminDate.setMonth(adminDate.getMonth() + matchedTemplate.intervalMonths)
          calculatedDueDate = adminDate.toISOString().split('T')[0]
        }
      }

      return {
        ...v,
        templateId: matchedTemplate ? matchedTemplate.id : null,
        nextDueDate: calculatedDueDate || null,
        isCore: matchedTemplate ? matchedTemplate.isCore : false,
      }
    })

    return NextResponse.json({
      success: true,
      cardData: {
        ...scanResult,
        vaccinations: processedVaccinations,
        matchedAnimalId: animal ? animal.id : null,
      },
    })
  } catch (error: any) {
    console.error('Error scanning vet card with Gemini:', error)
    return NextResponse.json(
      { message: error.message || 'An error occurred while analyzing the vet card.' },
      { status: 500 }
    )
  }
}
