'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { Header } from '@/components/dashboard/Header'
import { MobileNav } from '@/components/dashboard/MobileNav'
import { BottomNav } from '@/components/dashboard/BottomNav'
import OfflineStatusBanner from '@/components/offline/OfflineStatusBanner'
import ServiceWorkerRegister from '@/components/pwa/ServiceWorkerRegister'
import PwaInstallPrompt from '@/components/pwa/PwaInstallPrompt'
import { QuickLogFloatingButton } from '@/components/dashboard/QuickLogFloatingButton'

type DashboardShellProps = {
  userName: string
  userRole: 'CUSTOMER' | 'HANDLER' | 'ADMIN'
  children: React.ReactNode
}

export default function DashboardShell({ userName, userRole, children }: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const user = { name: userName, role: userRole }

  return (
    <div className="dashboard-shell flex h-screen w-full overflow-hidden" style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <div className="hidden shrink-0 lg:flex">
        <Sidebar user={user} collapsed={sidebarCollapsed} />
      </div>
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} user={user} />
      <main className="flex h-full flex-1 flex-col overflow-hidden" style={{ background: 'var(--color-bg)' }}>
        <Header
          onMenuClick={() => setMobileNavOpen(true)}
          isMenuOpen={mobileNavOpen}
          onSidebarToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
          isSidebarCollapsed={sidebarCollapsed}
          user={user}
        />
        <OfflineStatusBanner />
        <div className="flex-1 overflow-y-auto p-5 pb-20 lg:p-8 lg:pb-8 scroll-smooth">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </div>
      </main>
      <BottomNav onMenuClick={() => setMobileNavOpen(true)} isMenuOpen={mobileNavOpen} />
      <QuickLogFloatingButton />
      <ServiceWorkerRegister />
      <PwaInstallPrompt />
    </div>
  )
}
