/**
 * SafePaws Nigeria - Client-side IndexedDB Cache & Offline Mutation Queue
 * Enables farmers and pet owners to view and log animal data without an internet connection.
 */

const DB_NAME = 'safepaws_offline_db'
const DB_VERSION = 1

export interface SyncQueueItem {
  id: string
  endpoint: string
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body: any
  description: string
  createdAt: string
  attempts: number
  lastError?: string
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not available in this environment'))
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result

      if (!db.objectStoreNames.contains('animals')) {
        db.createObjectStore('animals', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('groups')) {
        db.createObjectStore('groups', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('vaccinations')) {
        db.createObjectStore('vaccinations', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('treatments')) {
        db.createObjectStore('treatments', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('weights')) {
        db.createObjectStore('weights', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('heats')) {
        db.createObjectStore('heats', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('breedings')) {
        db.createObjectStore('breedings', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('syncQueue')) {
        const queueStore = db.createObjectStore('syncQueue', { keyPath: 'id' })
        queueStore.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// Generic Store Helpers
// ─────────────────────────────────────────────────────────────────────────────

async function setStoreItems<T extends { id: string }>(storeName: string, items: T[]): Promise<void> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      
      // Clear old entries and bulk insert new items
      store.clear()
      items.forEach((item) => store.put(item))

      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch (err) {
    console.warn(`[SafePaws Offline] Failed to cache items in ${storeName}:`, err)
  }
}

async function getStoreItems<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result as T[])
      request.onerror = () => reject(request.error)
    })
  } catch (err) {
    console.warn(`[SafePaws Offline] Failed to retrieve items from ${storeName}:`, err)
    return []
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Entity-Specific Caching
// ─────────────────────────────────────────────────────────────────────────────

export async function cacheAnimals(animals: any[]): Promise<void> {
  await setStoreItems('animals', animals)
}

export async function getCachedAnimals(): Promise<any[]> {
  return getStoreItems('animals')
}

export async function cacheGroups(groups: any[]): Promise<void> {
  await setStoreItems('groups', groups)
}

export async function getCachedGroups(): Promise<any[]> {
  return getStoreItems('groups')
}

export async function cacheVaccinations(vaccinations: any[]): Promise<void> {
  await setStoreItems('vaccinations', vaccinations)
}

export async function getCachedVaccinations(): Promise<any[]> {
  return getStoreItems('vaccinations')
}

export async function cacheTreatments(treatments: any[]): Promise<void> {
  await setStoreItems('treatments', treatments)
}

export async function getCachedTreatments(): Promise<any[]> {
  return getStoreItems('treatments')
}

// ─────────────────────────────────────────────────────────────────────────────
// Offline Sync Queue
// ─────────────────────────────────────────────────────────────────────────────

export async function enqueueSync(item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'attempts'>): Promise<SyncQueueItem> {
  const db = await openDB()
  const syncItem: SyncQueueItem = {
    ...item,
    id: `sync_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    createdAt: new Date().toISOString(),
    attempts: 0,
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction('syncQueue', 'readwrite')
    const store = tx.objectStore('syncQueue')
    const request = store.put(syncItem)

    request.onsuccess = () => resolve(syncItem)
    request.onerror = () => reject(request.error)
  })
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  return getStoreItems<SyncQueueItem>('syncQueue')
}

export async function removeSyncItem(id: string): Promise<void> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readwrite')
      const store = tx.objectStore('syncQueue')
      const request = store.delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  } catch (err) {
    console.warn('[SafePaws Offline] Failed to remove item from syncQueue:', err)
  }
}

export async function incrementSyncAttempts(id: string, errorMsg?: string): Promise<void> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readwrite')
      const store = tx.objectStore('syncQueue')
      const getReq = store.get(id)

      getReq.onsuccess = () => {
        const item = getReq.result as SyncQueueItem
        if (!item) return resolve()
        item.attempts += 1
        if (errorMsg) item.lastError = errorMsg
        store.put(item)
      }

      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch (err) {
    console.warn('[SafePaws Offline] Failed to increment sync attempts:', err)
  }
}

export async function clearSyncQueue(): Promise<void> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readwrite')
      const store = tx.objectStore('syncQueue')
      const request = store.clear()

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  } catch (err) {
    console.warn('[SafePaws Offline] Failed to clear syncQueue:', err)
  }
}
