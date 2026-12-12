import {
  getSyncQueue,
  removeSyncItem,
  incrementSyncAttempts,
  SyncQueueItem,
} from './db'

export interface SyncResult {
  total: number
  synced: number
  failed: number
  errors: string[]
}

let isSyncing = false

export function notifySyncStateChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('safepaws:sync-state-change'))
  }
}

export async function processSyncQueue(): Promise<SyncResult> {
  if (typeof window === 'undefined' || !navigator.onLine) {
    return { total: 0, synced: 0, failed: 0, errors: ['Device is offline'] }
  }

  if (isSyncing) {
    return { total: 0, synced: 0, failed: 0, errors: ['Sync is already in progress'] }
  }

  isSyncing = true
  notifySyncStateChange()

  const queue = await getSyncQueue()
  const result: SyncResult = {
    total: queue.length,
    synced: 0,
    failed: 0,
    errors: [],
  }

  if (queue.length === 0) {
    isSyncing = false
    notifySyncStateChange()
    return result
  }

  for (const item of queue) {
    try {
      const res = await fetch(item.endpoint, {
        method: item.method,
        headers: {
          'Content-Type': 'application/json',
          'X-SafePaws-Offline-Sync': 'true',
        },
        body: JSON.stringify(item.body),
      })

      if (res.ok) {
        await removeSyncItem(item.id)
        result.synced += 1
      } else {
        const errorData = await res.json().catch(() => ({}))
        const errMsg = errorData.error || errorData.message || `HTTP ${res.status}`
        result.failed += 1
        result.errors.push(`${item.description}: ${errMsg}`)
        await incrementSyncAttempts(item.id, errMsg)
      }
    } catch (networkErr) {
      // Still no real internet connection despite navigator.onLine flag
      const errMsg = networkErr instanceof Error ? networkErr.message : 'Network error'
      result.failed += 1
      result.errors.push(`${item.description}: ${errMsg}`)
      await incrementSyncAttempts(item.id, errMsg)
      break // Stop trying rest of queue if network failed
    }
  }

  isSyncing = false
  notifySyncStateChange()
  return result
}

export function isSyncInProgress(): boolean {
  return isSyncing
}
