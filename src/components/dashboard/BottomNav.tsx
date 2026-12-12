'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, PawPrint, HeartPulse, PlusCircle, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: 'Animals', href: '/dashboard/pets', icon: PawPrint },
  { label: 'Health', href: '/dashboard/health', icon: HeartPulse },
  { label: 'Book', href: '/dashboard/booking', icon: PlusCircle },
] as const

interface BottomNavProps {
  onMenuClick: () => void
  isMenuOpen?: boolean
}

export function BottomNav({ onMenuClick, isMenuOpen = false }: BottomNavProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex h-16 items-stretch border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {TABS.map(({ label, href, icon: Icon, ...tab }) => {
        const exact = 'exact' in tab && tab.exact
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
              active ? 'text-primary' : 'text-text-muted hover:text-text',
            )}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        )
      })}

      <button
        type="button"
        onClick={onMenuClick}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        className="flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <Menu size={20} aria-hidden="true" />
        <span>Menu</span>
      </button>
    </nav>
  )
}

export default BottomNav
