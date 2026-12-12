import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import Profile from '@/components/dashboard/Profile'
import { notFound } from 'next/navigation'

export default async function ProfilePage() {
  const session = await auth()
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { fullName: true, email: true, phoneNumber: true, emailVerified: true, role: true },
  })
  if (!user) notFound()
  return <Profile {...user} phoneNumber={user.phoneNumber ?? ''} emailVerified={Boolean(user.emailVerified)} />
}
