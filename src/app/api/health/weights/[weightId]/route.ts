import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ weightId: string }>
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to delete a weight log.' }, { status: 401 })
  }

  const { weightId } = await params

  const existing = await prisma.weightLog.findFirst({
    where: {
      id: weightId,
      animal: { userId: session.user.id },
    },
    include: {
      animal: { select: { id: true } },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Weight log not found.' }, { status: 404 })
  }

  const animalId = existing.animal.id

  await prisma.weightLog.delete({
    where: { id: weightId },
  })

  // Update animal's current weight to the most recent remaining log (or null if none)
  const latestRemaining = await prisma.weightLog.findFirst({
    where: { animalId },
    orderBy: { recordedAt: 'desc' },
  })

  await prisma.animal.update({
    where: { id: animalId },
    data: { weightKg: latestRemaining ? latestRemaining.weightKg : null },
  })

  return NextResponse.json({ message: 'Weight log deleted.' })
}
