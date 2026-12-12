import { NextResponse } from 'next/server'
import { auth } from '@/../auth'
import { prisma } from '@/lib/prisma'
import { parseQuickLogWithGemini } from '@/lib/gemini'

// In-memory tenant daily quota cache
const quotaCache = new Map<string, { count: number; dateStr: string }>()

function getLagosDate(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date())
}

function checkAndIncrementQuota(userId: string): { allowed: boolean; remaining: number; limit: number } {
  const today = getLagosDate()
  const limit = 15 // 15 requests per day on free tier
  const record = quotaCache.get(userId)

  if (!record || record.dateStr !== today) {
    quotaCache.set(userId, { count: 1, dateStr: today })
    return { allowed: true, remaining: limit - 1, limit }
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0, limit }
  }

  record.count += 1
  return { allowed: true, remaining: limit - record.count, limit }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const { allowed, remaining, limit } = checkAndIncrementQuota(userId)

    if (!allowed) {
      return NextResponse.json({
        success: false,
        action: 'QUOTA_EXHAUSTED',
        quotaRemaining: 0,
        quotaLimit: limit,
        refusalReason: 'Daily AI Quick-Log quota reached (15/15). Your notes can be entered using the standard form.',
      })
    }

    const formData = await request.formData()
    const text = formData.get('text') as string | null
    const audioFile = formData.get('audio') as File | null
    const imageFile = formData.get('image') as File | null
    const contextAnimalId = formData.get('contextAnimalId') as string | null

    if (!text && !audioFile && !imageFile) {
      return NextResponse.json({ error: 'At least one input (text, audio, or image) is required' }, { status: 400 })
    }

    // Convert audio to base64 if present
    let audioBase64: string | undefined
    let audioMimeType: string | undefined
    if (audioFile && audioFile.size > 0) {
      const buffer = Buffer.from(await audioFile.arrayBuffer())
      audioBase64 = buffer.toString('base64')
      audioMimeType = audioFile.type || 'audio/webm'
    }

    // Convert image to base64 if present
    let imageBase64: string | undefined
    let imageMimeType: string | undefined
    if (imageFile && imageFile.size > 0) {
      const buffer = Buffer.from(await imageFile.arrayBuffer())
      imageBase64 = buffer.toString('base64')
      imageMimeType = imageFile.type || 'image/jpeg'
    }

    // Retrieve active tenant animals, groups, and vaccine templates
    const [animals, groups, templates] = await Promise.all([
      prisma.animal.findMany({
        where: { userId, status: 'ACTIVE' },
        select: { id: true, name: true, species: true, earTagNumber: true },
        take: 100,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.animalGroup.findMany({
        where: { userId },
        select: {
          id: true,
          name: true,
          animals: {
            select: { id: true, name: true, earTagNumber: true },
          },
        },
      }),
      prisma.vaccinationTemplate.findMany({
        select: { id: true, vaccineName: true, species: true },
      }),
    ])

    const todayDate = getLagosDate()

    const parseResult = await parseQuickLogWithGemini({
      text: text || undefined,
      audioBase64,
      audioMimeType,
      imageBase64,
      imageMimeType,
      contextAnimalId: contextAnimalId || undefined,
      tenantContext: {
        animals,
        groups: groups.map((g) => ({
          id: g.id,
          name: g.name,
          count: g.animals.length,
          animalIds: g.animals.map((a) => a.id),
        })),
        templates,
        todayDate,
      },
    })

    // If a group was matched, enrich with child animal IDs
    if (parseResult.matchedGroup && !parseResult.matchedAnimals?.length) {
      const foundGroup = groups.find((g) => g.id === parseResult.matchedGroup?.id || g.name.toLowerCase() === parseResult.matchedGroup?.name.toLowerCase())
      if (foundGroup) {
        parseResult.matchedGroup = {
          id: foundGroup.id,
          name: foundGroup.name,
          animals: foundGroup.animals,
        }
      }
    }

    return NextResponse.json({
      ...parseResult,
      quotaRemaining: remaining,
      quotaLimit: limit,
    })
  } catch (error: any) {
    console.error('Error in /api/ai/quick-log route:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
