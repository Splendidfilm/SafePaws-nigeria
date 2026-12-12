'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Bell,
  Syringe,
  Stethoscope,
  Lightbulb,
  Car,
  CheckCircle2,
  Trash2,
  Check,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
  ExternalLink,
  Loader2,
  CalendarDays,
} from 'lucide-react'
import { subscribeToPushNotifications } from '@/components/pwa/ServiceWorkerRegister'

export interface NotificationItem {
  id: string
  type: 'VACCINATION_DUE' | 'TREATMENT_FOLLOWUP' | 'HEALTH_TIP' | 'BOOKING_UPDATE' | 'SYSTEM'
  title: string
  body: string
  link?: string | null
  isRead: boolean
  createdAt: string
  animal?: {
    id: string
    name: string
    species: string
    photoUrl?: string | null
  } | null
}

export interface NotificationPreference {
  emailReminders: boolean
  pushNotifications: boolean
  healthTips: boolean
}

interface NotificationsHubProps {
  initialNotifications: NotificationItem[]
  initialUnreadCount: number
  initialPreferences: NotificationPreference
}

const TYPE_CONFIG = {
  VACCINATION_DUE: {
    icon: Syringe,
    color: 'text-amber-700 bg-amber-100/80 border-amber-200',
    label: 'Vaccination Due',
  },
  TREATMENT_FOLLOWUP: {
    icon: Stethoscope,
    color: 'text-blue-700 bg-blue-100/80 border-blue-200',
    label: 'Treatment Follow-up',
  },
  HEALTH_TIP: {
    icon: Lightbulb,
    color: 'text-emerald-700 bg-emerald-100/80 border-emerald-200',
    label: 'Veterinary Tip',
  },
  BOOKING_UPDATE: {
    icon: Car,
    color: 'text-purple-700 bg-purple-100/80 border-purple-200',
    label: 'Trip Update',
  },
  SYSTEM: {
    icon: Bell,
    color: 'text-slate-700 bg-slate-100/80 border-slate-200',
    label: 'System Notice',
  },
}

export default function NotificationsHub({
  initialNotifications,
  initialUnreadCount,
  initialPreferences,
}: NotificationsHubProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount)
  const [filterCategory, setFilterCategory] = useState<string>('ALL')
  const [preferences, setPreferences] = useState(initialPreferences)
  const [showSettings, setShowSettings] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [pushStatus, setPushStatus] = useState<string>('')
  const [savingPrefs, setSavingPrefs] = useState(false)

  const filtered = notifications.filter((n) => {
    if (filterCategory === 'ALL') return true
    if (filterCategory === 'UNREAD') return !n.isRead
    return n.type === filterCategory
  })

  async function handleMarkRead(notificationId: string) {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      })
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      )
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch {
      // Ignore
    }
  }

  async function handleMarkAllRead() {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      })
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch {
      // Ignore
    }
  }

  async function handleDelete(id: string) {
    try {
      await fetch(`/api/notifications?id=${id}`, { method: 'DELETE' })
      const item = notifications.find((n) => n.id === id)
      if (item && !item.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1))
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    } catch {
      // Ignore
    }
  }

  async function handleClearRead() {
    try {
      await fetch('/api/notifications?clearRead=true', { method: 'DELETE' })
      setNotifications((prev) => prev.filter((n) => !n.isRead))
    } catch {
      // Ignore
    }
  }

  async function handleSyncReminders() {
    setSyncing(true)
    try {
      const res = await fetch('/api/cron/reminders', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        // Refetch notifications
        const listRes = await fetch('/api/notifications')
        const listData = await listRes.json()
        setNotifications(listData.notifications || [])
        setUnreadCount(listData.unreadCount || 0)
      }
    } catch {
      // Ignore
    } finally {
      setSyncing(false)
    }
  }

  async function handleEnablePush() {
    setPushStatus('Requesting...')
    try {
      await subscribeToPushNotifications()
      setPushStatus('Enabled!')
      setPreferences((p) => ({ ...p, pushNotifications: true }))
      setTimeout(() => setPushStatus(''), 3000)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Push permission could not be activated')
      setPushStatus('')
    }
  }

  async function handleTogglePref(key: keyof NotificationPreference, val: boolean) {
    const updated = { ...preferences, [key]: val }
    setPreferences(updated)
    setSavingPrefs(true)
    try {
      await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      })
    } catch {
      // Ignore
    } finally {
      setSavingPrefs(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary mb-2">
            <Bell size={14} />
            <span>Alerts & Proactive Care</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-text">Notification Center</h1>
          <p className="mt-1 text-sm text-text-sub">
            Vaccination due dates, medical follow-ups, livestock tips, and journey progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncReminders}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition disabled:opacity-60"
            title="Scan upcoming vaccination dates and follow-ups"
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Scanning...' : 'Check Reminders'}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition"
          >
            <SlidersHorizontal size={14} />
            Settings
          </button>
        </div>
      </header>

      {/* Settings Card (Collapsible) */}
      {showSettings && (
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="text-sm font-bold text-text">Notification Channels & Delivery</h3>
              <p className="text-xs text-text-sub">Control how and when you receive care alerts.</p>
            </div>
            {savingPrefs && (
              <span className="text-[11px] text-text-sub flex items-center gap-1">
                <Loader2 size={12} className="animate-spin" /> Saving...
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-bg text-xs cursor-pointer">
              <div>
                <span className="font-bold text-text block">Email Alerts</span>
                <span className="text-text-sub text-[11px]">Due dates & receipts</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.emailReminders}
                onChange={(e) => handleTogglePref('emailReminders', e.target.checked)}
                className="rounded text-primary focus:ring-primary h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-bg text-xs cursor-pointer">
              <div>
                <span className="font-bold text-text block">Mobile & Web Push</span>
                <span className="text-text-sub text-[11px]">Instant device pings</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.pushNotifications}
                onChange={(e) => handleTogglePref('pushNotifications', e.target.checked)}
                className="rounded text-primary focus:ring-primary h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-bg text-xs cursor-pointer">
              <div>
                <span className="font-bold text-text block">Veterinary Tips</span>
                <span className="text-text-sub text-[11px]">Seasonal herd advice</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.healthTips}
                onChange={(e) => handleTogglePref('healthTips', e.target.checked)}
                className="rounded text-primary focus:ring-primary h-4 w-4"
              />
            </label>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={handleEnablePush}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/20 transition"
            >
              <Smartphone size={14} />
              {pushStatus || 'Register This Browser for Push Alerts'}
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Updates' },
            { id: 'UNREAD', label: `Unread (${unreadCount})` },
            { id: 'VACCINATION_DUE', label: 'Vaccines' },
            { id: 'TREATMENT_FOLLOWUP', label: 'Treatments' },
            { id: 'HEALTH_TIP', label: 'Health Tips' },
            { id: 'BOOKING_UPDATE', label: 'Journeys' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filterCategory === cat.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-surface text-text-sub hover:text-text hover:bg-surface-raised border border-border'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Check size={13} />
              Mark all read
            </button>
          )}

          {notifications.some((n) => n.isRead) && (
            <button
              type="button"
              onClick={handleClearRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-text-sub hover:text-red-600 transition ml-2"
            >
              <Trash2 size={13} />
              Clear read
            </button>
          )}
        </div>
      </div>

      {/* Notification Cards */}
      {filtered.length > 0 ? (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          {filtered.map((item) => {
            const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.SYSTEM
            const Icon = config.icon

            const timeFormatted = new Intl.DateTimeFormat('en-NG', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'Africa/Lagos',
            }).format(new Date(item.createdAt))

            return (
              <div
                key={item.id}
                className={`flex items-start gap-4 p-4 sm:p-5 transition-colors ${
                  !item.isRead ? 'bg-[#F4FAF6]/70' : 'hover:bg-surface-raised'
                }`}
              >
                {/* Category Icon */}
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-base ${config.color}`}
                >
                  <Icon size={18} />
                </span>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-sub">
                      {config.label}
                    </span>
                    {!item.isRead && (
                      <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                    )}
                  </div>

                  <h3 className="font-bold text-text text-sm sm:text-base mt-0.5">{item.title}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-text-sub leading-relaxed">
                    {item.body}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                    <span className="text-text-muted flex items-center gap-1 text-[11px]">
                      <CalendarDays size={12} />
                      {timeFormatted}
                    </span>

                    {item.link && (
                      <Link
                        href={item.link}
                        onClick={() => !item.isRead && handleMarkRead(item.id)}
                        className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                      >
                        <span>Open details</span>
                        <ExternalLink size={12} />
                      </Link>
                    )}

                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(item.id)}
                        className="font-semibold text-text-sub hover:text-text"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg p-1.5 text-text-muted hover:text-red-600 hover:bg-red-50 transition"
                  title="Remove alert"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <Bell size={28} className="mx-auto text-primary/50" />
          <h3 className="mt-2 text-sm font-bold text-text">No notifications found</h3>
          <p className="mt-1 text-xs text-text-sub">
            {filterCategory === 'UNREAD'
              ? 'You are all caught up! No unread notifications.'
              : 'You will receive reminders here as vaccination dates and follow-ups approach.'}
          </p>
          <button
            type="button"
            onClick={handleSyncReminders}
            disabled={syncing}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            Check for Upcoming Reminders
          </button>
        </div>
      )}
    </div>
  )
}
