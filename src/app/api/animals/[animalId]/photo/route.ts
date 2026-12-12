import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'

type RouteContext = { params: Promise<{ animalId: string }> }
const MAX_SIZE = 5 * 1024 * 1024
const allowedTypes: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function cloudinarySignature(parameters: Record<string, string>, secret: string) {
  const serialized = Object.keys(parameters).sort().map((key) => `${key}=${parameters[key]}`).join('&')
  return createHash('sha1').update(`${serialized}${secret}`).digest('hex')
}

export async function POST(request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ message: 'Sign in to upload a photo.' }, { status: 401 })

  const { animalId } = await params
  const animal = await prisma.animal.findFirst({ where: { id: animalId, userId: session.user.id } })
  if (!animal) return NextResponse.json({ message: 'Animal not found.' }, { status: 404 })

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ message: 'Photo uploads are not configured yet.' }, { status: 503 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ message: 'Choose an image to upload.' }, { status: 400 })
  }
  const file = formData.get('file')
  if (!(file instanceof File)) return NextResponse.json({ message: 'Choose an image to upload.' }, { status: 400 })
  if (!allowedTypes[file.type]) return NextResponse.json({ message: 'Use a JPG, PNG, or WebP image.' }, { status: 415 })
  if (file.size === 0 || file.size > MAX_SIZE) return NextResponse.json({ message: 'The image must be smaller than 5 MB.' }, { status: 413 })

  const timestamp = Math.floor(Date.now() / 1000).toString()
  const folder = 'safepaws/animals'
  const publicId = `${animal.id}-${timestamp}`
  const signature = cloudinarySignature({ folder, public_id: publicId, timestamp }, apiSecret)
  const upload = new FormData()
  upload.set('file', file, `${animal.id}.${allowedTypes[file.type]}`)
  upload.set('api_key', apiKey)
  upload.set('timestamp', timestamp)
  upload.set('folder', folder)
  upload.set('public_id', publicId)
  upload.set('signature', signature)

  let cloudResponse: Response
  try {
    cloudResponse = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      body: upload,
      signal: AbortSignal.timeout(30_000),
    })
  } catch {
    return NextResponse.json({ message: 'Could not reach image storage. Please try again.' }, { status: 502 })
  }
  const result = await cloudResponse.json().catch(() => null) as { secure_url?: string; error?: { message?: string } } | null
  if (!cloudResponse.ok || !result?.secure_url) {
    console.error('Cloudinary upload failed:', result?.error?.message ?? cloudResponse.status)
    return NextResponse.json({ message: 'Photo upload failed. Please try again.' }, { status: 502 })
  }

  const updatedAnimal = await prisma.animal.update({ where: { id: animal.id }, data: { photoUrl: result.secure_url } })
  return NextResponse.json({ photoUrl: updatedAnimal.photoUrl })
}
