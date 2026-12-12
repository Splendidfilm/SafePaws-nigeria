import { auth } from '@/auth'
import DashboardShell from '@/components/dashboard/DashboardShell'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  return (
    <DashboardShell
      userName={session.user.name || session.user.email || 'Account Holder'}
      userRole={session.user.role}
    >
      {children}
    </DashboardShell>
  )
}
