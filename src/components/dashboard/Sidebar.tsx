'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ElementType } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  PawPrint,
  LifeBuoy,
  Car,
  Headset,
  X,
  LogOut,
  UserCircle,
  ShieldCheck,
  HeartPulse,
  Heart,
  MapPinned,
  Bell,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Logo, { SafePawsIcon } from "@/components/ui/Logo";
import { accountRoleLabel } from "@/lib/roles";

// ─── Nav structure (matches TRD §5.3 navigation spec) ────────────────────────

const NAV_MAIN = [
  { label: "Dashboard",        href: "/dashboard",               icon: LayoutDashboard, exact: true },
  { label: "Bookings",         href: "/dashboard/bookings",      icon: CalendarDays },
  { label: "Animals & Pets",   href: "/dashboard/pets",          icon: PawPrint },
  { label: "Health records",   href: "/dashboard/health",        icon: HeartPulse },
  { label: "Breeding & Cycles", href: "/dashboard/breeding",     icon: Heart },
  { label: "Trip tracking",    href: "/dashboard/tracking",      icon: MapPinned },
  { label: "Updates",          href: "/dashboard/notifications", icon: Bell },
];

const NAV_SECONDARY = [
  { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
];

function SidebarLink({
  href,
  label,
  icon: Icon,
  exact = false,
  onClose,
  collapsed = false,
}: {
  href: string;
  label: string;
  icon: ElementType;
  exact?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onClose}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center rounded-xl py-2 text-sm transition-colors ${collapsed ? "justify-center px-2" : "gap-3 px-3"}`}
      style={{
        background: active ? "color-mix(in srgb, var(--color-primary) 12%, transparent)" : "transparent",
        color: active ? "var(--color-primary)" : "var(--color-text-sub)",
        fontWeight: active ? 600 : 500,
      }}
      onMouseEnter={(event) => {
        if (!active) event.currentTarget.style.background = "var(--color-surface-raised)";
      }}
      onMouseLeave={(event) => {
        if (!active) event.currentTarget.style.background = "transparent";
      }}
    >
      <Icon
        size={18}
        strokeWidth={active ? 2.5 : 2}
        style={{ color: active ? "var(--color-primary)" : "var(--color-text-muted)", flexShrink: 0 }}
      />
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

interface SidebarProps {
  onClose?: () => void;
  isMobile?: boolean;
  collapsed?: boolean;
  user: { name: string; role: string };
}

export function Sidebar({ onClose, isMobile = false, collapsed = false, user }: SidebarProps) {
  const [showSupportCard, setShowSupportCard] = useState(true);

  // Load persistent dismissal preference from localStorage
  useEffect(() => {
    try {
      const dismissed = localStorage.getItem("safepaws_dismiss_support_card");
      if (dismissed === "true") {
        setShowSupportCard(false);
      }
    } catch {
      // Ignore localStorage availability errors
    }
  }, []);

  const handleDismissSupport = () => {
    setShowSupportCard(false);
    try {
      localStorage.setItem("safepaws_dismiss_support_card", "true");
    } catch {
      // Ignore localStorage availability errors
    }
  };

  return (
    <aside
      className={`flex h-full shrink-0 flex-col overflow-hidden transition-[width] duration-300 ease-in-out ${collapsed && !isMobile ? "w-[5.25rem]" : "w-64"}`}
      style={{
        background: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
      }}
    >
      <div className={`flex h-full flex-col ${collapsed && !isMobile ? "p-3" : "p-4"}`}>

        {/* ── Wordmark / Header ─────────────────────────────────────────────── */}
        <div className={`mb-6 flex min-h-12 items-center ${collapsed && !isMobile ? "justify-center" : "justify-between px-1"}`}>
          {collapsed && !isMobile ? (
            <Link
              href="/dashboard"
              aria-label="SafePaws dashboard"
              title="SafePaws dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl transition-transform hover:scale-105"
            >
              <SafePawsIcon className="h-10 w-10" />
            </Link>
          ) : (
            <Logo href="/dashboard" className="h-11 w-auto" />
          )}

          {isMobile && (
            <button
              onClick={onClose}
              className="flex h-11 w-11 items-center justify-center rounded-[--radius-sm] transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              style={{ color: "var(--color-text-muted)" }}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* ── Main nav (sleek, comfortable spacing) ─────────────────────────── */}
        <nav className="sidebar-scroll flex flex-1 flex-col gap-1 overflow-y-auto pr-0.5" aria-label="Main navigation">
          {NAV_MAIN.map(({ label, href, icon, exact }) => (
            <SidebarLink
              key={href}
              href={href}
              label={label}
              icon={icon}
              exact={exact}
              onClose={onClose}
              collapsed={collapsed && !isMobile}
            />
          ))}

          <div className="my-2" style={{ borderTop: "1px solid var(--color-border)" }} />

          {NAV_SECONDARY.map(({ label, href, icon }) => (
            <SidebarLink
              key={href}
              href={href}
              label={label}
              icon={icon}
              onClose={onClose}
              collapsed={collapsed && !isMobile}
            />
          ))}
          {user.role === "ADMIN" && (
            <SidebarLink
              href="/dashboard/admin/bookings"
              label="Booking requests"
              icon={ShieldCheck}
              onClose={onClose}
              collapsed={collapsed && !isMobile}
            />
          )}
        </nav>

        {/* ── Bottom section ────────────────────────────────────────────────── */}
        <div className="mt-auto space-y-3 pt-3">

          {/* Dismissible Support Card */}
          {(!collapsed || isMobile) && showSupportCard && (
            <div
              className="relative rounded-[--radius-md] border p-3.5 transition-all duration-200"
              style={{
                background: "color-mix(in srgb, var(--color-primary) 6%, var(--color-surface))",
                borderColor: "color-mix(in srgb, var(--color-primary) 16%, transparent)",
              }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Headset size={14} style={{ color: "var(--color-primary)", flexShrink: 0 }} />
                  <span className="text-xs font-bold" style={{ color: "var(--color-primary)" }}>
                    Need Help?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDismissSupport}
                  className="flex h-5 w-5 items-center justify-center rounded transition-colors hover:bg-black/5"
                  style={{ color: "var(--color-text-muted)" }}
                  aria-label="Remove support card"
                  title="Remove from sidebar"
                >
                  <X size={13} />
                </button>
              </div>
              <p className="mb-2.5 text-xs leading-relaxed" style={{ color: "var(--color-text-sub)" }}>
                Send the team a message through the Help Center form.
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/support"
                  onClick={onClose}
                  className="flex-1 rounded-[--radius-sm] border py-1.5 text-center text-xs font-semibold transition-colors hover:opacity-90"
                  style={{
                    background: "var(--color-surface)",
                    color: "var(--color-primary)",
                    borderColor: "color-mix(in srgb, var(--color-primary) 24%, transparent)",
                  }}
                >
                  Contact Support
                </Link>
                <button
                  type="button"
                  onClick={handleDismissSupport}
                  className="rounded-[--radius-sm] px-2 py-1.5 text-xs font-medium transition-colors hover:bg-surface-raised"
                  style={{ color: "var(--color-text-muted)" }}
                  title="Remove from sidebar"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Book a Ride CTA */}
          <Link
            href="/dashboard/booking"
            onClick={onClose}
            title={collapsed ? "Request a journey" : undefined}
            className={`flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold tracking-wide transition-colors ${collapsed ? "px-0" : "gap-2 px-3"}`}
            style={{
              background: "var(--color-primary)",
              color: "var(--color-primary-foreground)",
              boxShadow: "0 4px 14px color-mix(in srgb, var(--color-primary) 35%, transparent)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "var(--color-primary-hover)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "var(--color-primary)")
            }
          >
            <Car size={17} />
            {!collapsed && <span>Request a journey</span>}
          </Link>

          {/* User row */}
          <div className={`flex items-center border-t border-border pt-3 ${collapsed && !isMobile ? "flex-col gap-3 px-0" : "gap-3 px-2"}`}>
            <Link
              href="/dashboard/profile"
              onClick={onClose}
              title={collapsed && !isMobile ? user.name : undefined}
              className={`flex min-w-0 ${collapsed && !isMobile ? "justify-center" : "flex-1 items-center gap-3"}`}
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                style={{ background: "var(--color-primary)", color: "var(--color-primary-foreground)" }}
              >
                {user.name.trim().charAt(0).toUpperCase() || "P"}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold leading-tight" style={{ color: "var(--color-text)" }}>
                    {user.name}
                  </p>
                  <p className="truncate text-xs" style={{ color: "var(--color-text-sub)" }}>
                    {accountRoleLabel(user.role)}
                  </p>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-xl p-2 transition-colors hover:bg-surface-raised"
              style={{ color: "var(--color-text-muted)" }}
              aria-label="Log out"
              title="Log out"
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "var(--color-error)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)")
              }
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
