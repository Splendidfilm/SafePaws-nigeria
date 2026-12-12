import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

type RouteContext = { params: Promise<{ groupId: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  const { groupId } = await params
  const existing = await prisma.animalGroup.findFirst({ where: { id: groupId, userId: session.user.id } })
  if (!existing) return NextResponse.json({ message: 'Group not found.' }, { status: 404 })

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 })
  }

  const data: { name?: string; description?: string | null } = {}
  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name || name.length > 80) return NextResponse.json({ message: 'Enter a valid name.' }, { status: 400 })
    data.name = name
  }
  if (body.description !== undefined) {
    const desc = typeof body.description === 'string' ? body.description.trim() : ''
    if (desc.length > 500) return NextResponse.json({ message: 'Description too long.' }, { status: 400 })
    data.description = desc || null
  }

  const group = await prisma.animalGroup.update({
    where: { id: existing.id },
    data,
    include: { _count: { select: { animals: true } } },
  })
  return NextResponse.json({ group })
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  const { groupId } = await params
  const existing = await prisma.animalGroup.findFirst({ where: { id: groupId, userId: session.user.id } })
  if (!existing) return NextResponse.json({ message: 'Group not found.' }, { status: 404 })

  await prisma.animalGroup.delete({ where: { id: existing.id } })
  return NextResponse.json({ message: 'Group removed.' })
}
