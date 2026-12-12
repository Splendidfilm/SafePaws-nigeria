'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle, CheckCircle2, ChevronDown, ChevronUp, FileText, FolderPlus,
  ImagePlus, LayoutGrid, List, Loader2, PawPrint, Pencil, Plus, Save, Search, Tag, Trash2,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'
import { exportAnimalsToCsv } from '@/lib/exportUtils'
import Modal from '@/components/ui/Modal'
import { AnimalListSkeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/utils'
import {
  cacheAnimals,
  getCachedAnimals,
  cacheGroups,
  getCachedGroups,
  enqueueSync,
} from '@/lib/offline/db'
import { notifySyncStateChange } from '@/lib/offline/syncEngine'

export type AnimalRecord = {
  id: string
  name: string
  species: Species
  breed: string | null
  sex: 'MALE' | 'FEMALE' | 'UNKNOWN' | null
  dateOfBirth: string | null
  colour: string | null
  weightKg: number | null
  photoUrl: string | null
  microchipId: string | null
  earTagNumber: string | null
  legBandNumber: string | null
  tattooNumber: string | null
  registrationNumber: string | null
  acquisitionMethod: 'BORN_ON_FARM' | 'PURCHASED' | 'ADOPTED' | 'RESCUED' | 'GIFTED' | 'OTHER' | null
  acquisitionDate: string | null
  acquisitionSource: string | null
  status: 'ACTIVE' | 'SOLD' | 'DECEASED' | 'TRANSFERRED' | 'LOST'
  statusNotes: string | null
  allergies: string | null
  medicalNotes: string | null
  groupId: string | null
  group?: { id: string; name: string } | null
  _count?: { vaccinations: number; bookings: number }
}

export type GroupRecord = {
  id: string
  name: string
  description: string | null
  _count?: { animals: number }
}

type AnimalForm = {
  name: string
  species: Species
  breed: string
  sex: string
  dateOfBirth: string
  colour: string
  weightKg: string
  groupId: string
  // Identification
  microchipId: string
  earTagNumber: string
  legBandNumber: string
  tattooNumber: string
  registrationNumber: string
  // Acquisition & Status
  acquisitionMethod: string
  acquisitionDate: string
  acquisitionSource: string
  status: 'ACTIVE' | 'SOLD' | 'DECEASED' | 'TRANSFERRED' | 'LOST'
  statusNotes: string
  // Notes
  allergies: string
  medicalNotes: string
}

const EMPTY_FORM: AnimalForm = {
  name: '',
  species: 'DOG',
  breed: '',
  sex: '',
  dateOfBirth: '',
  colour: '',
  weightKg: '',
  groupId: '',
  microchipId: '',
  earTagNumber: '',
  legBandNumber: '',
  tattooNumber: '',
  registrationNumber: '',
  acquisitionMethod: '',
  acquisitionDate: '',
  acquisitionSource: '',
  status: 'ACTIVE',
  statusNotes: '',
  allergies: '',
  medicalNotes: '',
}

const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: 'DOG', label: 'Dog' },
  { value: 'CAT', label: 'Cat' },
  { value: 'GOAT', label: 'Goat' },
  { value: 'SHEEP', label: 'Sheep' },
  { value: 'CATTLE', label: 'Cattle (Cow / Bull)' },
  { value: 'PIG', label: 'Pig' },
  { value: 'POULTRY', label: 'Poultry (Chicken / Turkey / Duck)' },
  { value: 'RABBIT', label: 'Rabbit' },
  { value: 'BIRD', label: 'Bird' },
  { value: 'HORSE', label: 'Horse / Donkey' },
  { value: 'FISH', label: 'Fish' },
  { value: 'OTHER', label: 'Other' },
]

function formFromAnimal(animal: AnimalRecord): AnimalForm {
  return {
    name: animal.name,
    species: animal.species || 'OTHER',
    breed: animal.breed ?? '',
    sex: animal.sex ?? '',
    dateOfBirth: animal.dateOfBirth?.slice(0, 10) ?? '',
    colour: animal.colour ?? '',
    weightKg: animal.weightKg == null ? '' : String(animal.weightKg),
    groupId: animal.groupId ?? '',
    microchipId: animal.microchipId ?? '',
    earTagNumber: animal.earTagNumber ?? '',
    legBandNumber: animal.legBandNumber ?? '',
    tattooNumber: animal.tattooNumber ?? '',
    registrationNumber: animal.registrationNumber ?? '',
    acquisitionMethod: animal.acquisitionMethod ?? '',
    acquisitionDate: animal.acquisitionDate?.slice(0, 10) ?? '',
    acquisitionSource: animal.acquisitionSource ?? '',
    status: animal.status || 'ACTIVE',
    statusNotes: animal.statusNotes ?? '',
    allergies: animal.allergies ?? '',
    medicalNotes: animal.medicalNotes ?? '',
  }
}

function primaryIdentifier(animal: AnimalRecord): string | null {
  if (animal.earTagNumber) return `Ear tag: ${animal.earTagNumber}`
  if (animal.microchipId) return `Microchip: ${animal.microchipId}`
  if (animal.legBandNumber) return `Band: ${animal.legBandNumber}`
  if (animal.registrationNumber) return `Reg: ${animal.registrationNumber}`
  return null
}

const inputClass = 'h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary'
const labelClass = 'flex flex-col gap-1.5 text-xs font-semibold text-text-sub'

const actionBase =
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

export default function AnimalManager() {
  const [animals, setAnimals] = useState<AnimalRecord[]>([])
  const [groups, setGroups] = useState<GroupRecord[]>([])
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('ALL')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const viewTouched = useRef(false)
  const [form, setForm] = useState<AnimalForm>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#animal-form') {
      return true
    }
    return false
  })
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AnimalRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Advanced section toggles in form
  const [showIdentifiers, setShowIdentifiers] = useState(false)
  const [showAcquisition, setShowAcquisition] = useState(false)

  // Group modal state
  const [groupModalOpen, setGroupModalOpen] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const [newGroupDesc, setNewGroupDesc] = useState('')
  const [groupError, setGroupError] = useState('')
  const [savingGroup, setSavingGroup] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    setLoadFailed(false)
    try {
      const [animalsRes, groupsRes] = await Promise.all([
        fetch('/api/animals'),
        fetch('/api/groups'),
      ])
      const [animalsData, groupsData] = await Promise.all([
        animalsRes.json(),
        groupsRes.json(),
      ])

      if (!animalsRes.ok) throw new Error(animalsData.message || 'Could not load animals.')
      const animalsList = animalsData.animals || animalsData.pets || []
      setAnimals(animalsList)
      void cacheAnimals(animalsList)

      if (groupsRes.ok && groupsData.groups) {
        setGroups(groupsData.groups)
        void cacheGroups(groupsData.groups)
      }
    } catch (err) {
      // Offline fallback: load cached data from IndexedDB
      try {
        const cachedAnimals = await getCachedAnimals()
        const cachedGroups = await getCachedGroups()
        if (cachedAnimals && cachedAnimals.length > 0) {
          setAnimals(cachedAnimals)
          setGroups(cachedGroups || [])
          setError('Working offline: Displaying locally cached animals.')
          return
        }
      } catch {
        // IndexedDB read failed
      }
      setError(err instanceof Error ? err.message : 'Could not load animal data.')
      setLoadFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const [animalsRes, groupsRes] = await Promise.all([
          fetch('/api/animals'),
          fetch('/api/groups'),
        ])
        const [animalsData, groupsData] = await Promise.all([
          animalsRes.json(),
          groupsRes.json(),
        ])

        if (!animalsRes.ok) throw new Error(animalsData.message || 'Could not load animals.')
        const animalsList = animalsData.animals || animalsData.pets || []
        if (!cancelled) {
          setAnimals(animalsList)
          void cacheAnimals(animalsList)
          if (groupsRes.ok && groupsData.groups) {
            setGroups(groupsData.groups)
            void cacheGroups(groupsData.groups)
          }
          setLoading(false)
        }
      } catch (err) {
        if (cancelled) return
        try {
          const cachedAnimals = await getCachedAnimals()
          const cachedGroups = await getCachedGroups()
          if (cachedAnimals && cachedAnimals.length > 0) {
            setAnimals(cachedAnimals)
            setGroups(cachedGroups || [])
            setError('Working offline: Displaying locally cached animals.')
            setLoading(false)
            return
          }
        } catch {
          // IndexedDB read failed
        }
        setError(err instanceof Error ? err.message : 'Could not load animal data.')
        setLoadFailed(true)
        setLoading(false)
      }
    }
    void init()
    return () => {
      cancelled = true
    }
  }, [])

  // Clear hash such as /dashboard/pets#animal-form after opening dialog
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#animal-form') {
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  // Default to a compact table for larger herds, cards for a handful of animals.
  useEffect(() => {
    if (viewTouched.current) return
    setViewMode(animals.length >= 5 ? 'table' : 'grid')
  }, [animals.length])

  function change<K extends keyof AnimalForm>(key: K, value: AnimalForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setPhotoFile(null)
    setError('')
    setLoadFailed(false)
    setShowIdentifiers(false)
    setShowAcquisition(false)
  }

  function openAdd() {
    resetForm()
    setNotice('')
    setFormOpen(true)
  }

  function startEdit(animal: AnimalRecord) {
    setEditingId(animal.id)
    setForm(formFromAnimal(animal))
    setPhotoFile(null)
    setError('')
    setNotice('')
    setShowIdentifiers(Boolean(animal.earTagNumber || animal.microchipId || animal.legBandNumber || animal.registrationNumber))
    setShowAcquisition(Boolean(animal.acquisitionMethod || animal.acquisitionDate || animal.acquisitionSource || animal.status !== 'ACTIVE'))
    setFormOpen(true)
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open)
    if (!open) resetForm()
  }

  function chooseView(mode: 'grid' | 'table') {
    viewTouched.current = true
    setViewMode(mode)
  }

  async function saveAnimal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      ...form,
      weightKg: form.weightKg || null,
      groupId: form.groupId || null,
      sex: form.sex || null,
      acquisitionMethod: form.acquisitionMethod || null,
    }

    // Check if offline before attempting network request
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        const tempId = editingId || `offline_${Date.now()}`
        const optimisticAnimal: AnimalRecord = {
          id: tempId,
          name: form.name,
          species: form.species,
          breed: form.breed || null,
          sex: (form.sex as AnimalRecord['sex']) || null,
          dateOfBirth: form.dateOfBirth || null,
          colour: form.colour || null,
          weightKg: form.weightKg ? parseFloat(form.weightKg) : null,
          photoUrl: null,
          microchipId: form.microchipId || null,
          earTagNumber: form.earTagNumber || null,
          legBandNumber: form.legBandNumber || null,
          tattooNumber: form.tattooNumber || null,
          registrationNumber: form.registrationNumber || null,
          acquisitionMethod: (form.acquisitionMethod as AnimalRecord['acquisitionMethod']) || null,
          acquisitionDate: form.acquisitionDate || null,
          acquisitionSource: form.acquisitionSource || null,
          status: form.status,
          statusNotes: form.statusNotes || null,
          allergies: form.allergies || null,
          medicalNotes: form.medicalNotes || null,
          groupId: form.groupId || null,
          group: groups.find((g) => g.id === form.groupId) || null,
        }

        await enqueueSync({
          endpoint: editingId ? `/api/animals/${editingId}` : '/api/animals',
          method: editingId ? 'PATCH' : 'POST',
          body: payload,
          description: `Save animal ${form.name}`,
        })

        setAnimals((prev) => {
          const updated = editingId
            ? prev.map((a) => (a.id === editingId ? optimisticAnimal : a))
            : [optimisticAnimal, ...prev]
          void cacheAnimals(updated)
          return updated
        })

        notifySyncStateChange()
        resetForm()
        setFormOpen(false)
        setNotice('Saved locally in offline storage. It will automatically sync to SafePaws when you reconnect.')
      } catch {
        setError('Failed to queue offline record.')
      } finally {
        setSaving(false)
      }
      return
    }

    try {
      const response = await fetch(editingId ? `/api/animals/${editingId}` : '/api/animals', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save animal profile.')

      const savedAnimal = data.animal || data.pet
      if (photoFile && savedAnimal?.id) {
        const uploadData = new FormData()
        uploadData.set('file', photoFile)
        const uploadResponse = await fetch(`/api/animals/${savedAnimal.id}/photo`, {
          method: 'POST',
          body: uploadData,
        })
        const uploadResult = await uploadResponse.json()
        if (!uploadResponse.ok) {
          await loadData()
          setEditingId(savedAnimal.id)
          setError(`Animal profile saved. ${uploadResult.message || 'Photo upload failed; please try again.'}`)
          setPhotoFile(null)
          return
        }
      }

      resetForm()
      setFormOpen(false)
      await loadData()
    } catch (err) {
      // If network error occurred during fetch, queue for sync
      try {
        const tempId = editingId || `offline_${Date.now()}`
        const optimisticAnimal: AnimalRecord = {
          id: tempId,
          name: form.name,
          species: form.species,
          breed: form.breed || null,
          sex: (form.sex as AnimalRecord['sex']) || null,
          dateOfBirth: form.dateOfBirth || null,
          colour: form.colour || null,
          weightKg: form.weightKg ? parseFloat(form.weightKg) : null,
          photoUrl: null,
          microchipId: form.microchipId || null,
          earTagNumber: form.earTagNumber || null,
          legBandNumber: form.legBandNumber || null,
          tattooNumber: form.tattooNumber || null,
          registrationNumber: form.registrationNumber || null,
          acquisitionMethod: (form.acquisitionMethod as AnimalRecord['acquisitionMethod']) || null,
          acquisitionDate: form.acquisitionDate || null,
          acquisitionSource: form.acquisitionSource || null,
          status: form.status,
          statusNotes: form.statusNotes || null,
          allergies: form.allergies || null,
          medicalNotes: form.medicalNotes || null,
          groupId: form.groupId || null,
          group: groups.find((g) => g.id === form.groupId) || null,
        }

        await enqueueSync({
          endpoint: editingId ? `/api/animals/${editingId}` : '/api/animals',
          method: editingId ? 'PATCH' : 'POST',
          body: payload,
          description: `Save animal ${form.name}`,
        })

        setAnimals((prev) => {
          const updated = editingId
            ? prev.map((a) => (a.id === editingId ? optimisticAnimal : a))
            : [optimisticAnimal, ...prev]
          void cacheAnimals(updated)
          return updated
        })

        notifySyncStateChange()
        resetForm()
        setFormOpen(false)
        setNotice('Network unavailable. Record saved locally and queued for synchronization.')
        return
      } catch {
        // Fall through
      }
      setError(err instanceof Error ? err.message : 'Could not save animal profile.')
    } finally {
      setSaving(false)
    }
  }

  async function confirmRemove() {
    if (!deleteTarget) return
    setDeleting(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`/api/animals/${deleteTarget.id}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not remove this animal.')
      setAnimals((current) => current.filter((item) => item.id !== deleteTarget.id))
      if (editingId === deleteTarget.id) resetForm()
      setDeleteTarget(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove this animal.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  function openGroupModal() {
    setGroupError('')
    setGroupModalOpen(true)
  }

  async function createGroup(e: React.FormEvent) {
    e.preventDefault()
    if (!newGroupName.trim()) return
    setSavingGroup(true)
    setGroupError('')
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newGroupName.trim(), description: newGroupDesc.trim() || null }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not create group.')
      setGroups((prev) => [data.group, ...prev])
      setNewGroupName('')
      setNewGroupDesc('')
      setGroupModalOpen(false)
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : 'Failed to create group')
    } finally {
      setSavingGroup(false)
    }
  }

  const hasLivestock = animals.some((a) =>
    ['GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH'].includes(a.species)
  )
  const titleText = hasLivestock ? 'Animals & Livestock' : 'My Pets'
  const subText = hasLivestock
    ? 'Manage your animals, herds, identification tags, and care records.'
    : 'Save care details to use when requesting a journey or tracking health.'

  const query = search.trim().toLowerCase()
  const filteredAnimals = animals.filter((animal) => {
    const matchesGroup =
      selectedGroupFilter === 'ALL'
        ? true
        : selectedGroupFilter === 'UNGROUPED'
          ? !animal.groupId
          : animal.groupId === selectedGroupFilter
    if (!matchesGroup) return false
    if (!query) return true
    return [
      animal.name,
      animal.breed,
      animal.earTagNumber,
      animal.microchipId,
      animal.legBandNumber,
      animal.registrationNumber,
      animal.group?.name,
    ].some((value) => value?.toLowerCase().includes(query))
  })

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-text">{titleText}</h1>
          <p className="mt-1 text-sm text-text-sub">{subText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportAnimalsToCsv(animals)}
            disabled={animals.length === 0}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-semibold text-text transition hover:bg-surface-raised disabled:opacity-50"
            title="Download CSV spreadsheet of your registered animals"
          >
            <DownloadIcon />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openGroupModal}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-semibold text-text transition hover:bg-surface-raised"
          >
            <FolderPlus size={16} className="text-primary" />
            <span>Groups / Herds</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
          >
            <Plus size={16} /> Add {hasLivestock ? 'an animal' : 'a pet'}
          </button>
        </div>
      </div>

      {/* Search + view controls */}
      {animals.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, tag or breed"
              aria-label="Search animal records"
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm text-text outline-none transition focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-semibold text-text-muted sm:inline">View</span>
            <div
              role="group"
              aria-label="Animal view mode"
              className="inline-flex overflow-hidden rounded-xl border border-border bg-surface"
            >
              <button
                type="button"
                onClick={() => chooseView('grid')}
                aria-pressed={viewMode === 'grid'}
                aria-label="Card view"
                title="Card view"
                className={cn(
                  actionBase,
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-text-sub hover:bg-surface-raised',
                )}
              >
                <LayoutGrid size={17} />
              </button>
              <button
                type="button"
                onClick={() => chooseView('table')}
                aria-pressed={viewMode === 'table'}
                aria-label="Table view"
                title="Table view"
                className={cn(
                  actionBase,
                  viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-text-sub hover:bg-surface-raised',
                )}
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Group Filter Tabs (if groups exist) */}
      {groups.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <span className="mr-1 text-xs font-semibold text-text-muted">Filter by group:</span>
          <button
            type="button"
            onClick={() => setSelectedGroupFilter('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              selectedGroupFilter === 'ALL'
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-surface text-text-sub hover:bg-surface-raised'
            }`}
          >
            All ({animals.length})
          </button>
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setSelectedGroupFilter(group.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedGroupFilter === group.id
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-surface text-text-sub hover:bg-surface-raised'
              }`}
            >
              {group.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedGroupFilter('UNGROUPED')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              selectedGroupFilter === 'UNGROUPED'
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-surface text-text-sub hover:bg-surface-raised'
            }`}
          >
            Ungrouped ({animals.filter((a) => !a.groupId).length})
          </button>
        </div>
      )}

      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={16} /> {notice}
        </div>
      )}

      {error && !loadFailed && !formOpen && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Animal Cards / Table */}
      {loading ? (
        <AnimalListSkeleton />
      ) : loadFailed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/10 p-5 text-sm text-error">
          <span className="flex items-center gap-2"><AlertCircle size={16} />{error || 'Could not load your records.'}</span>
          <button type="button" onClick={() => void loadData()} className="rounded-lg border border-error/30 px-3 py-2 font-semibold">Try again</button>
        </div>
      ) : filteredAnimals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <PawPrint size={28} className="mx-auto text-primary" />
          <h2 className="mt-3 font-bold text-text">No animal records found</h2>
          <p className="mt-1 text-sm text-text-sub">
            {query
              ? `No records match “${search.trim()}”. Try a different name, tag or breed.`
              : selectedGroupFilter !== 'ALL'
                ? 'No animals in this selected group.'
                : 'Add your first animal to start managing health and journey requests.'}
          </p>
          {query && (
            <button type="button" onClick={() => setSearch('')} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised">
              Clear search
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredAnimals.map((animal) => {
            const speciesKey = (animal.species || 'OTHER') as Species
            const primaryId = primaryIdentifier(animal)

            return (
              <article key={animal.id} className="rounded-2xl border border-border bg-surface p-5 transition hover:border-[#D2E3D8] hover:shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {animal.photoUrl ? (
                      <img src={animal.photoUrl} alt={animal.name} className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover" />
                    ) : (
                      <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border/50 text-2xl"
                        style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                      >
                        {SPECIES_ICONS[speciesKey] || '🐾'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="truncate font-bold text-text">{animal.name}</h2>
                        {animal.sex && (
                          <span className="rounded bg-surface-raised px-1.5 py-0.5 text-xs font-medium text-text-sub">
                            {animal.sex === 'MALE' ? '♂ Male' : animal.sex === 'FEMALE' ? '♀ Female' : ''}
                          </span>
                        )}
                        {animal.status && animal.status !== 'ACTIVE' && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            {animal.status}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs capitalize text-text-sub">
                        {[
                          animal.breed || speciesKey.toLowerCase(),
                          animal.weightKg ? `${animal.weightKg} kg` : null,
                          animal.colour ? animal.colour : null,
                        ].filter(Boolean).join(' · ')}
                      </p>
                      {animal.group && (
                        <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                          <Tag size={10} /> {animal.group.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      href={`/dashboard/animals/${animal.id}/card`}
                      title="View & print official health passport card"
                      className={cn(actionBase, 'border border-border px-2 text-text hover:bg-surface-raised')}
                    >
                      <FileText size={14} className="text-emerald-700 dark:text-emerald-400" />
                      <span>Card</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => startEdit(animal)}
                      aria-label={`Edit ${animal.name}`}
                      title="Edit animal"
                      className={cn(actionBase, 'px-2 text-primary hover:bg-primary/10')}
                    >
                      <Pencil size={15} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(animal)}
                      aria-label={`Remove ${animal.name}`}
                      title="Remove animal"
                      className={cn(actionBase, 'text-text-muted hover:bg-error/10 hover:text-error')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {primaryId && (
                  <p className="mt-3 inline-block rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text-sub">
                    {primaryId}
                  </p>
                )}

                {(animal.allergies || animal.medicalNotes) && (
                  <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-text-sub">
                    {animal.allergies && <p><strong className="text-text">Allergies:</strong> {animal.allergies}</p>}
                    {animal.medicalNotes && <p><strong className="text-text">Care notes:</strong> {animal.medicalNotes}</p>}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <caption className="sr-only">Animal and livestock records</caption>
              <thead className="bg-surface-raised text-[11px] uppercase tracking-wide text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Animal</th>
                  <th scope="col" className="px-4 py-3 font-semibold">ID / Tag</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Breed</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Group</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAnimals.map((animal) => {
                  const speciesKey = (animal.species || 'OTHER') as Species
                  return (
                    <tr key={animal.id} className="transition-colors hover:bg-surface-raised/60">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {animal.photoUrl ? (
                            <img src={animal.photoUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover" />
                          ) : (
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/50 text-lg"
                              style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                              aria-hidden="true"
                            >
                              {SPECIES_ICONS[speciesKey] || '🐾'}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-text">{animal.name}</p>
                            <p className="truncate text-xs capitalize text-text-sub">
                              {[speciesKey.toLowerCase(), animal.weightKg ? `${animal.weightKg} kg` : null].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-text-sub">{primaryIdentifier(animal)?.replace(/^[^:]+:\s*/, '') ?? '—'}</td>
                      <td className="px-4 py-2.5 text-text-sub">{animal.breed || '—'}</td>
                      <td className="px-4 py-2.5 text-text-sub">{animal.group?.name ?? '—'}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold',
                            animal.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'bg-amber-100 text-amber-800',
                          )}
                        >
                          {animal.status === 'ACTIVE' ? 'Active' : animal.status.charAt(0) + animal.status.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/dashboard/animals/${animal.id}/card`}
                            title="View & print official health passport card"
                            aria-label={`View health card for ${animal.name}`}
                            className={cn(actionBase, 'text-text hover:bg-surface-raised')}
                          >
                            <FileText size={16} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => startEdit(animal)}
                            aria-label={`Edit ${animal.name}`}
                            title="Edit animal"
                            className={cn(actionBase, 'text-primary hover:bg-primary/10')}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(animal)}
                            aria-label={`Remove ${animal.name}`}
                            title="Remove animal"
                            className={cn(actionBase, 'text-text-muted hover:bg-error/10 hover:text-error')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit form — slide-over dialog */}
      <Modal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        title={editingId ? 'Edit animal profile' : `Add ${hasLivestock ? 'an animal' : 'a pet'}`}
        description="Enter identification, physical details, and handling instructions."
        size="xl"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => handleFormOpenChange(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-text-sub transition hover:bg-surface-raised"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="animal-form"
              disabled={saving}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Save profile'}
            </button>
          </div>
        }
      >
        <form id="animal-form" onSubmit={saveAnimal} className="space-y-5">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Core Info */}
            <label className={labelClass}>
              Name, Tag or Batch ID *
              <input className={inputClass} maxLength={80} required value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="e.g. Bella, Cow #14 or Flock A" />
            </label>

            <label className={labelClass}>
              Species *
              <select className={inputClass} value={form.species} onChange={(e) => change('species', e.target.value as Species)}>
                {SPECIES_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Sex
              <select className={inputClass} value={form.sex} onChange={(e) => change('sex', e.target.value)}>
                <option value="">Select sex</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="UNKNOWN">Unknown</option>
              </select>
            </label>

            <label className={labelClass}>
              Breed / Variety
              <input className={inputClass} maxLength={100} value={form.breed} onChange={(e) => change('breed', e.target.value)} placeholder="e.g. Boer goat, German Shepherd, Broiler" />
            </label>

            <label className={labelClass}>
              Group / Herd
              <select className={inputClass} value={form.groupId} onChange={(e) => change('groupId', e.target.value)}>
                <option value="">No group (standalone)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Colour / Markings
              <input className={inputClass} maxLength={100} value={form.colour} onChange={(e) => change('colour', e.target.value)} placeholder="e.g. Black with white spot" />
            </label>

            <label className={labelClass}>
              Date of birth
              <input className={inputClass} type="date" max={new Date().toISOString().slice(0, 10)} value={form.dateOfBirth} onChange={(e) => change('dateOfBirth', e.target.value)} />
            </label>

            <label className={labelClass}>
              Weight (kg)
              <input className={inputClass} type="number" min="0.01" max="10000" step="0.1" value={form.weightKg} onChange={(e) => change('weightKg', e.target.value)} placeholder="e.g. 15.5" />
            </label>

            <label className={labelClass}>
              Status
              <select className={inputClass} value={form.status} onChange={(e) => change('status', e.target.value as AnimalForm['status'])}>
                <option value="ACTIVE">Active (In care)</option>
                <option value="SOLD">Sold</option>
                <option value="DECEASED">Deceased</option>
                <option value="TRANSFERRED">Transferred</option>
                <option value="LOST">Lost</option>
              </select>
            </label>
          </div>

          {/* Identification Tags (Collapsible) */}
          <div className="rounded-xl border border-border bg-bg p-4">
            <button
              type="button"
              onClick={() => setShowIdentifiers(!showIdentifiers)}
              aria-expanded={showIdentifiers}
              className="flex w-full items-center justify-between text-xs font-bold text-text"
            >
              <span className="flex items-center gap-2">
                <Tag size={14} className="text-primary" />
                Identification Tags (Ear tag, Microchip, Leg band, Registration)
              </span>
              {showIdentifiers ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showIdentifiers && (
              <div className="mt-4 grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                <label className={labelClass}>
                  Ear Tag Number <span className="text-[10px] font-normal">(Livestock)</span>
                  <input className={inputClass} maxLength={60} value={form.earTagNumber} onChange={(e) => change('earTagNumber', e.target.value)} placeholder="e.g. NG-LAG-0042" />
                </label>

                <label className={labelClass}>
                  Microchip ID <span className="text-[10px] font-normal">(Pets / Equine)</span>
                  <input className={inputClass} maxLength={60} value={form.microchipId} onChange={(e) => change('microchipId', e.target.value)} placeholder="e.g. 985141002934812" />
                </label>

                <label className={labelClass}>
                  Leg Band Number <span className="text-[10px] font-normal">(Poultry / Birds)</span>
                  <input className={inputClass} maxLength={60} value={form.legBandNumber} onChange={(e) => change('legBandNumber', e.target.value)} placeholder="e.g. B-104" />
                </label>

                <label className={labelClass}>
                  Tattoo / Brand Mark
                  <input className={inputClass} maxLength={60} value={form.tattooNumber} onChange={(e) => change('tattooNumber', e.target.value)} placeholder="e.g. Left ear brand" />
                </label>

                <label className={labelClass}>
                  Registration / Pedigree Number
                  <input className={inputClass} maxLength={80} value={form.registrationNumber} onChange={(e) => change('registrationNumber', e.target.value)} placeholder="e.g. Kennel Club ID" />
                </label>
              </div>
            )}
          </div>

          {/* Acquisition & History (Collapsible) */}
          <div className="rounded-xl border border-border bg-bg p-4">
            <button
              type="button"
              onClick={() => setShowAcquisition(!showAcquisition)}
              aria-expanded={showAcquisition}
              className="flex w-full items-center justify-between text-xs font-bold text-text"
            >
              <span>Acquisition & Origin Details (Optional)</span>
              {showAcquisition ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showAcquisition && (
              <div className="mt-4 grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                <label className={labelClass}>
                  Acquisition Method
                  <select className={inputClass} value={form.acquisitionMethod} onChange={(e) => change('acquisitionMethod', e.target.value)}>
                    <option value="">Select origin</option>
                    <option value="BORN_ON_FARM">Born on farm / at home</option>
                    <option value="PURCHASED">Purchased / Bought</option>
                    <option value="ADOPTED">Adopted</option>
                    <option value="RESCUED">Rescued</option>
                    <option value="GIFTED">Gifted</option>
                    <option value="OTHER">Other</option>
                  </select>
                </label>

                <label className={labelClass}>
                  Acquisition Date
                  <input className={inputClass} type="date" value={form.acquisitionDate} onChange={(e) => change('acquisitionDate', e.target.value)} />
                </label>

                <label className={labelClass}>
                  Source / Breeder / Vendor
                  <input className={inputClass} maxLength={100} value={form.acquisitionSource} onChange={(e) => change('acquisitionSource', e.target.value)} placeholder="e.g. Shika Livestock Farm" />
                </label>

                <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>
                  Status Notes / Remarks
                  <input className={inputClass} maxLength={300} value={form.statusNotes} onChange={(e) => change('statusNotes', e.target.value)} placeholder="e.g. Sold to Ibadan farm in October" />
                </label>
              </div>
            )}
          </div>

          {/* Care Notes & Photo */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Allergies & Dietary Restrictions
              <textarea className="min-h-16 w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-primary" maxLength={1000} value={form.allergies} onChange={(e) => change('allergies', e.target.value)} placeholder="Any feed sensitivities or allergies" />
            </label>

            <label className={labelClass}>
              Medical & Handling Notes
              <textarea className="min-h-16 w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-primary" maxLength={2000} value={form.medicalNotes} onChange={(e) => change('medicalNotes', e.target.value)} placeholder="Handling temperament, special care instructions, etc." />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              <span>Photo <span className="font-normal">(JPG, PNG or WebP, up to 5 MB)</span></span>
              <span className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-bg px-3 py-2 text-sm text-text">
                {photoFile ? <img src={URL.createObjectURL(photoFile)} alt="Selected preview" className="h-10 w-10 rounded-lg object-cover" /> : <ImagePlus size={18} className="text-primary" />}
                <span className="flex-1 truncate">{photoFile?.name ?? 'Choose an image file'}</span>
                <input className="max-w-36 text-xs" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhotoFile(event.target.files?.[0] ?? null)} />
              </span>
            </label>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open && !deleting) setDeleteTarget(null) }}
        title="Remove animal record?"
        description="This action cannot be undone."
        size="sm"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-text-sub transition hover:bg-surface-raised disabled:opacity-60"
            >
              Keep record
            </button>
            <button
              type="button"
              onClick={() => void confirmRemove()}
              disabled={deleting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-error px-4 text-sm font-bold text-white transition hover:bg-error/90 disabled:opacity-60"
            >
              {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              {deleting ? 'Removing...' : 'Remove'}
            </button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-text-sub">
          This removes <strong className="text-text">{deleteTarget?.name}</strong> and its care records from your account.
        </p>
      </Modal>

      {/* Group Create Modal */}
      <Modal
        open={groupModalOpen}
        onOpenChange={(open) => { setGroupModalOpen(open); if (!open) setGroupError('') }}
        title="Create group / herd"
        description="Group animals by pen, flock, breeding line, or household."
        size="md"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setGroupModalOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-text-sub transition hover:bg-surface-raised"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="group-form"
              disabled={savingGroup}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
            >
              {savingGroup ? 'Creating...' : 'Create group'}
            </button>
          </div>
        }
      >
        <form id="group-form" onSubmit={createGroup} className="space-y-4">
          {groupError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {groupError}
            </div>
          )}
          <label className={labelClass}>
            Group Name *
            <input
              className={inputClass}
              required
              maxLength={80}
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Breeding Does, Layer Flock A, Family Pets"
            />
          </label>
          <label className={labelClass}>
            Description (Optional)
            <textarea
              className="min-h-16 w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-primary"
              maxLength={500}
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="e.g. South pen goats for breeding"
            />
          </label>
        </form>
      </Modal>

      {/* Mobile floating add button */}
      {!formOpen && (
        <button
          type="button"
          onClick={openAdd}
          aria-label={`Add ${hasLivestock ? 'an animal' : 'a pet'}`}
          className="fixed bottom-24 right-5 z-20 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:hidden"
        >
          <Plus size={24} />
        </button>
      )}
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  )
}
