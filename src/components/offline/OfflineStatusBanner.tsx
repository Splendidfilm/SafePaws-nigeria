'use client'

import { useEffect, useState, useCallback } from 'react'
import { WifiOff, RefreshCw, CheckCircle2, AlertTriangle, CloudOff } from 'lucide-react'
import { getSyncQueue } from '@/lib/offline/db'
import { processSyncQueue, isSyncInProgress } from '@/lib/offline/syncEngine'

export default function OfflineStatusBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(true)
  const [pendingCount, setPendingCount] = useState<number>(0)
  const [syncing, setSyncing] = useState<boolean>(false)
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null)
  const [syncErrorMessage, setSyncErrorMessage] = useState<string | null>(null)

  const checkQueue = useCallback(async () => {
    try {
      const items = await getSyncQueue()
      setPendingCount(items.length)
      setSyncing(isSyncInProgress())
    } catch {
      // IndexedDB not ready or error
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    setIsOnline(navigator.onLine)
    void checkQueue()

    const handleOnline = () => {
      setIsOnline(true)
      // Attempt auto-sync when network returns
      void handleSync()
    }

    const handleOffline = () => {
      setIsOnline(false)
      setSyncSuccessMessage(null)
    }

    const handleSyncChange = () => {
      void checkQueue()
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('safepaws:sync-state-change', handleSyncChange)

    const interval = setInterval(checkQueue, 15000)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('safepaws:sync-state-change', handleSyncChange)
      clearInterval(interval)
    }
  }, [checkQueue])

  async function handleSync() {
    setSyncing(true)
    setSyncErrorMessage(null)
    const result = await processSyncQueue()
    await checkQueue()
    setSyncing(false)

    if (result.synced > 0) {
      setSyncSuccessMessage(`Synced ${result.synced} offline record${result.synced === 1 ? '' : 's'} to SafePaws.`)
      setTimeout(() => setSyncSuccessMessage(null), 5000)
    }
    if (result.failed > 0) {
      setSyncErrorMessage(`Could not sync ${result.failed} record${result.failed === 1 ? '' : 's'}. Check connection.`)
    }
  }

  // If online with 0 pending changes and no messages, don't display anything
  if (isOnline && pendingCount === 0 && !syncSuccessMessage && !syncErrorMessage) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-40 w-full"
    >
      <div
        className={`flex items-center justify-between gap-3 border-b px-4 py-2.5 shadow-sm sm:px-6 lg:px-8 ${
          !isOnline
            ? 'border-amber-300/60 bg-amber-50/95 text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/90 dark:text-amber-100'
            : syncSuccessMessage
              ? 'border-emerald-300/60 bg-emerald-50/95 text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-950/90 dark:text-emerald-100'
              : syncErrorMessage
                ? 'border-rose-300/60 bg-rose-50/95 text-rose-900 dark:border-rose-700/50 dark:bg-rose-950/90 dark:text-rose-100'
                : 'border-blue-300/60 bg-blue-50/95 text-blue-900 dark:border-blue-700/50 dark:bg-blue-950/90 dark:text-blue-100'
        }`}
      >
        <div className="flex items-center gap-3">
          {!isOnline ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-200/80 text-amber-800 dark:bg-amber-800 dark:text-amber-100">
              <WifiOff size={16} />
            </span>
          ) : syncSuccessMessage ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-200/80 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100">
              <CheckCircle2 size={16} />
            </span>
          ) : syncErrorMessage ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-200/80 text-rose-800 dark:bg-rose-800 dark:text-rose-100">
              <AlertTriangle size={16} />
            </span>
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-200/80 text-blue-800 dark:bg-blue-800 dark:text-blue-100">
              <CloudOff size={16} />
            </span>
          )}

          <div className="min-w-0">
            <p className="text-xs font-semibold">
              {!isOnline
                ? 'Offline mode active'
                : syncSuccessMessage
                  ? 'Sync completed'
                  : syncErrorMessage
                    ? 'Sync notice'
                    : 'Changes pending sync'}
            </p>
            <p className="text-[11px] opacity-85">
              {!isOnline
                ? pendingCount > 0
                  ? `${pendingCount} record${pendingCount === 1 ? '' : 's'} saved locally in pen/field. Will sync automatically.`
                  : 'SafePaws running from local storage. Cached animal records remain accessible.'
                : syncSuccessMessage || syncErrorMessage || `${pendingCount} record${pendingCount === 1 ? '' : 's'} queued to upload.`}
            </p>
          </div>
        </div>

        {isOnline && pendingCount > 0 && (
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-50"
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync now'}
          </button>
        )}
      </div>
    </div>
  )
}
