'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  HeartPulse,
  LifeBuoy,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  UserCircle,
} from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { signOut } from 'next-auth/react';
import Logo from '@/components/ui/Logo';
import { accountRoleLabel } from '@/lib/roles';

// ─── Dynamic Route Context ───────────────────────────────────────────────────

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview & recent operations' },
  '/dashboard/pets': { title: 'Animals & Pets', subtitle: 'Livestock batches, herds & companion pets' },
  '/dashboard/animals': { title: 'Animals & Pets', subtitle: 'Livestock batches, herds & companion pets' },
  '/dashboard/health': { title: 'Health Records', subtitle: 'Vaccinations, treatments & health logs' },
  '/dashboard/breeding': { title: 'Breeding & Cycles', subtitle: 'Estrus tracking, matings & litter records' },
  '/dashboard/bookings': { title: 'Bookings & Trips', subtitle: 'Scheduled transport & quotes' },
  '/dashboard/booking': { title: 'Request a Journey', subtitle: 'Book safe animal transport' },
  '/dashboard/tracking': { title: 'Trip Tracking', subtitle: 'Live transit status & route updates' },
  '/dashboard/notifications': { title: 'Notifications', subtitle: 'Reminders & account updates' },
  '/dashboard/profile': { title: 'Account Profile', subtitle: 'Personal credentials & farm details' },
  '/dashboard/settings': { title: 'Settings', subtitle: 'Preferences & notifications' },
  '/dashboard/support': { title: 'Help & Support', subtitle: 'Inquiries & veterinarian support' },
  '/dashboard/admin/bookings': { title: 'Booking Requests', subtitle: 'Admin quote dispatch queue' },
};

function getPageContext(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  for (const [route, meta] of Object.entries(PAGE_TITLES)) {
    if (route !== '/dashboard' && pathname.startsWith(route)) {
      return meta;
    }
  }
  return { title: 'Dashboard', subtitle: 'Your SafePaws animal portal' };
}

// ─── Header Component ────────────────────────────────────────────────────────

interface HeaderProps {
  onMenuClick: () => void;
  isMenuOpen: boolean;
  onSidebarToggle: () => void;
  isSidebarCollapsed: boolean;
  user: { name: string; role: string };
}

export function Header({
  onMenuClick,
  isMenuOpen,
  onSidebarToggle,
  isSidebarCollapsed,
  user,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { title, subtitle } = getPageContext(pathname);

  // ⌘K / Ctrl+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    router.push(`/dashboard/pets?search=${encodeURIComponent(query)}`);
  };

  const userInitial = user.name.trim().charAt(0).toUpperCase() || 'A';
  const firstName = user.name.trim().split(' ')[0] || user.name;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-border/80 bg-surface/95 px-4 backdrop-blur-md transition-colors sm:px-6 lg:px-8">
      {/* ── Left: Navigation Toggles & Context-Aware Page Title ─────────── */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        {/* Mobile menu trigger */}
        <button
          id="dashboard-menu-button"
          type="button"
          onClick={onMenuClick}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/70 text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
          aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          <Menu size={19} />
        </button>

        {/* Desktop sidebar toggle button */}
        <button
          type="button"
          onClick={onSidebarToggle}
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex"
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={isSidebarCollapsed}
          title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isSidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>

        {/* Mobile Logo */}
        <div className="lg:hidden">
          <Logo href="/dashboard" className="h-8 w-auto" />
        </div>

        {/* Dynamic Context Header */}
        <div className="hidden min-w-0 lg:block">
          <h1 className="truncate text-sm font-bold tracking-tight text-text leading-tight">{title}</h1>
          <p className="truncate text-xs text-text-sub">{subtitle}</p>
        </div>
      </div>

      {/* ── Center: Quick Search Bar ───────────────────────────────────── */}
      <form
        onSubmit={handleSearchSubmit}
        className="mx-4 hidden max-w-xs flex-1 items-center md:flex lg:max-w-md"
      >
        <div className="relative w-full">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search animals, records, bookings..."
            className="h-9 w-full rounded-xl border border-border/80 bg-surface-raised/70 pl-8.5 pr-11 text-xs text-text placeholder:text-text-muted transition-all focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border/70 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted shadow-2xs">
            ⌘K
          </kbd>
        </div>
      </form>

      {/* ── Right: Action Buttons, Alerts & Consolidated Profile ───────── */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {/* Quick CTA: Book a Journey */}
        <Link
          href="/dashboard/booking"
          className="hidden h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover sm:inline-flex"
        >
          <Plus size={15} />
          <span>Request Journey</span>
        </Link>

        {/* Help & Support quick button */}
        <Link
          href="/dashboard/support"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/70 text-text-sub transition-colors hover:bg-surface-raised hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Contact support"
          title="Help Center & Support"
        >
          <LifeBuoy size={17} />
        </Link>

        {/* Notifications Button */}
        <Link
          href="/dashboard/notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border/70 text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="View notifications and reminders"
          title="Notifications & reminders"
        >
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" />
        </Link>

        {/* Vertical divider */}
        <div className="mx-0.5 hidden h-5 w-px bg-border/80 sm:block" />

        {/* Consolidated Profile Dropdown Menu */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full border border-border/80 p-1 pr-2.5 transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Open user menu for ${user.name}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                {userInitial}
              </span>
              <span className="hidden max-w-[100px] truncate text-xs font-semibold text-text md:inline-block">
                {firstName}
              </span>
              <ChevronDown size={13} className="text-text-muted" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="z-50 min-w-56 rounded-2xl border border-border bg-surface p-1.5 shadow-xl backdrop-blur-md animate-in fade-in-0 zoom-in-95"
            >
              {/* Header with full name and role badge */}
              <div className="border-b border-border/70 px-3 py-2.5">
                <p className="truncate text-xs font-bold text-text">{user.name}</p>
                <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {accountRoleLabel(user.role)}
                </span>
              </div>

              {/* Navigation Items */}
              <div className="py-1">
                <DropdownMenu.Item asChild>
                  <Link
                    href="/dashboard/profile"
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus:bg-surface-raised focus:text-text focus:outline-none"
                  >
                    <UserCircle size={16} className="text-text-muted" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <Link
                    href="/dashboard/health"
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus:bg-surface-raised focus:text-text focus:outline-none"
                  >
                    <HeartPulse size={16} className="text-text-muted" />
                    <span>Health Records</span>
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <Link
                    href="/dashboard/support"
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus:bg-surface-raised focus:text-text focus:outline-none"
                  >
                    <LifeBuoy size={16} className="text-text-muted" />
                    <span>Help Center & Support</span>
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <Link
                    href="/dashboard/settings"
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-text-sub transition-colors hover:bg-surface-raised hover:text-text focus:bg-surface-raised focus:text-text focus:outline-none"
                  >
                    <Settings size={16} className="text-text-muted" />
                    <span>Account Settings</span>
                  </Link>
                </DropdownMenu.Item>
              </div>

              <DropdownMenu.Separator className="my-1 h-px bg-border/70" />

              {/* Sign out */}
              <DropdownMenu.Item
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-error transition-colors hover:bg-red-50 hover:text-error focus:bg-red-50 focus:text-error focus:outline-none"
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
