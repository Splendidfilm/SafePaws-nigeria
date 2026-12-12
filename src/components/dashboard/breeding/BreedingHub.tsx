'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Heart,
  Baby,
  Calendar,
  Clock,
  Plus,
  Users,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
  Flame,
  Activity,
  Trash2,
  ChevronRight,
  TrendingUp,
  Download,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'
import { getBiology } from '@/lib/breedingBiology'
import { exportBreedingRecordsToCsv } from '@/lib/exportUtils'

export interface HeatLogItem {
  id: string
  animalId: string
  startDate: string
  endDate?: string | null
  signsObserved?: string | null
  nextExpectedHeat?: string | null
  status: 'ACTIVE' | 'MATED' | 'PASSED'
  notes?: string | null
  animal: {
    id: string
    name: string
    species: string
    breed?: string | null
    sex?: string | null
    group?: { name: string } | null
  }
}

export interface BreedingRecordItem {
  id: string
  damId: string
  sireId?: string | null
  sireName?: string | null
  breedingDate: string
  method: 'NATURAL' | 'ARTIFICIAL_INSEMINATION'
  technicianName?: string | null
  pregnancyStatus: 'PENDING' | 'CONFIRMED_PREGNANT' | 'NOT_PREGNANT' | 'DELIVERED' | 'ABORTED'
  gestationDays: number
  expectedDeliveryDate?: string | null
  actualDeliveryDate?: string | null
  costNaira?: number | null
  notes?: string | null
  dam: {
    id: string
    name: string
    species: string
    breed?: string | null
    photoUrl?: string | null
    group?: { id: string; name: string } | null
  }
  sire?: {
    id: string
    name: string
    species: string
    breed?: string | null
    photoUrl?: string | null
  } | null
  birthRecord?: BirthRecordItem | null
}

export interface BirthRecordItem {
  id: string
  damId: string
  breedingRecordId?: string | null
  birthDate: string
  totalBorn: number
  bornAlive: number
  stillborn: number
  malesCount: number
  femalesCount: number
  deliveryNotes?: string | null
  veterinarianName?: string | null
  dam?: {
    id: string
    name: string
    species: string
  }
}

interface AnimalOption {
  id: string
  name: string
  species: Species | string
  sex?: string | null
  breed?: string | null
  groupId?: string | null
}

interface BreedingHubProps {
  initialHeats: HeatLogItem[]
  initialBreedings: BreedingRecordItem[]
  initialBirths: BirthRecordItem[]
  animals: AnimalOption[]
  hasLivestock: boolean
}

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

export default function BreedingHub({
  initialHeats,
  initialBreedings,
  initialBirths,
  animals,
  hasLivestock,
}: BreedingHubProps) {
  const [activeTab, setActiveTab] = useState<'pregnancies' | 'heats' | 'breedings' | 'births'>('pregnancies')
  const [heats, setHeats] = useState<HeatLogItem[]>(initialHeats)
  const [breedings, setBreedings] = useState<BreedingRecordItem[]>(initialBreedings)
  const [births, setBirths] = useState<BirthRecordItem[]>(initialBirths)

  // Modals state
  const [showLogHeatModal, setShowLogHeatModal] = useState(false)
  const [showLogMatingModal, setShowLogMatingModal] = useState(false)
  const [showLogDeliveryModal, setShowLogDeliveryModal] = useState(false)
  const [targetBreedingForDelivery, setTargetBreedingForDelivery] = useState<BreedingRecordItem | null>(null)

  // Heat Form State
  const females = animals.filter((a) => a.sex === 'FEMALE' || a.sex === 'UNKNOWN' || !a.sex)
  const males = animals.filter((a) => a.sex === 'MALE' || a.sex === 'UNKNOWN' || !a.sex)

  const [heatAnimalId, setHeatAnimalId] = useState(females[0]?.id || '')
  const [heatStartDate, setHeatStartDate] = useState(today)
  const [heatSigns, setHeatSigns] = useState('Standing heat, mounting, swollen vulva')
  const [heatNotes, setHeatNotes] = useState('')

  // Breeding Form State
  const [matingDamId, setMatingDamId] = useState(females[0]?.id || '')
  const [matingSireId, setMatingSireId] = useState('')
  const [matingSireExternalName, setMatingSireExternalName] = useState('')
  const [matingDate, setMatingDate] = useState(today)
  const [matingMethod, setMatingMethod] = useState<'NATURAL' | 'ARTIFICIAL_INSEMINATION'>('NATURAL')
  const [matingTechnician, setMatingTechnician] = useState('')
  const [matingCost, setMatingCost] = useState('')

  // Delivery Form State
  const [deliveryDamId, setDeliveryDamId] = useState(females[0]?.id || '')
  const [deliveryDate, setDeliveryDate] = useState(today)
  const [totalBorn, setTotalBorn] = useState(1)
  const [bornAlive, setBornAlive] = useState(1)
  const [stillborn, setStillborn] = useState(0)
  const [malesCount, setMalesCount] = useState(0)
  const [femalesCount, setFemalesCount] = useState(0)
  const [deliveryNotes, setDeliveryNotes] = useState('Healthy delivery, suckling actively')
  const [autoAddOffspring, setAutoAddOffspring] = useState(true)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Filter Active Pregnancies
  const activePregnancies = breedings.filter(
    (b) => b.pregnancyStatus === 'PENDING' || b.pregnancyStatus === 'CONFIRMED_PREGNANT'
  )

  const nowMs = new Date().getTime()

  // 1. Submit Heat Log
  async function handleSubmitHeat(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/breeding/heats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalId: heatAnimalId,
          startDate: heatStartDate,
          signsObserved: heatSigns,
          notes: heatNotes,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to log heat cycle')

      setHeats((prev) => [data.heatLog, ...prev])
      setShowLogHeatModal(false)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to log heat cycle')
    } finally {
      setSaving(false)
    }
  }

  // 2. Submit Mating Record
  async function handleSubmitMating(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/breeding/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          damId: matingDamId,
          sireId: matingSireId || undefined,
          sireName: matingSireExternalName || undefined,
          breedingDate: matingDate,
          method: matingMethod,
          technicianName: matingTechnician || undefined,
          costNaira: matingCost ? parseInt(matingCost, 10) : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to record mating')

      setBreedings((prev) => [data.record, ...prev])
      setShowLogMatingModal(false)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to record mating')
    } finally {
      setSaving(false)
    }
  }

  // 3. Submit Delivery Record
  async function handleSubmitDelivery(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/breeding/births', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          damId: targetBreedingForDelivery ? targetBreedingForDelivery.damId : deliveryDamId,
          breedingRecordId: targetBreedingForDelivery?.id || undefined,
          birthDate: deliveryDate,
          totalBorn,
          bornAlive,
          stillborn,
          malesCount,
          femalesCount,
          deliveryNotes,
          autoCreateOffspring: autoAddOffspring,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to record birth')

      setBirths((prev) => [data.birthRecord, ...prev])
      if (targetBreedingForDelivery) {
        setBreedings((prev) =>
          prev.map((b) =>
            b.id === targetBreedingForDelivery.id
              ? { ...b, pregnancyStatus: 'DELIVERED', actualDeliveryDate: deliveryDate }
              : b
          )
        )
      }
      setShowLogDeliveryModal(false)
      setTargetBreedingForDelivery(null)
      alert(
        data.createdOffspringCount > 0
          ? `Birth recorded and ${data.createdOffspringCount} new offspring added to your herd!`
          : 'Birth recorded successfully!'
      )
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to record delivery')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 mb-2">
            <Heart size={14} />
            <span>Reproduction & Heat Cycle Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-text">
            {hasLivestock ? 'Breeding, Gestation & Herd Cycles' : 'Breeding & Heat Cycles'}
          </h1>
          <p className="mt-1 text-sm text-text-sub">
            Track female estrus cycles, artificial insemination, gestation progress, and litter deliveries without paperwork.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportBreedingRecordsToCsv(heats, breedings, births)}
            disabled={heats.length === 0 && breedings.length === 0 && births.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition disabled:opacity-50"
            title="Download CSV spreadsheet of breeding, heats & litters"
          >
            <Download size={14} className="text-primary" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLogHeatModal(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition"
          >
            <Flame size={15} className="text-rose-600" />
            Log Heat Cycle
          </button>

          <button
            type="button"
            onClick={() => setShowLogMatingModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <Plus size={15} />
            Record Mating / AI
          </button>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid gap-3.5 grid-cols-2 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Active Pregnancies
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{activePregnancies.length}</span>
            <span className="text-xs text-rose-700 font-semibold">Expecting</span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Heat Cycles Logged
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{heats.length}</span>
            <span className="text-xs text-text-sub font-medium">Recorded</span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Total Mating Events
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{breedings.length}</span>
            <span className="text-xs text-text-sub font-medium">Natural & AI</span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Litters & Calvings
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{births.length}</span>
            <span className="text-xs text-emerald-700 font-medium">Delivered</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('pregnancies')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'pregnancies'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:text-text'
            }`}
          >
            <Baby size={16} />
            <span>Active Gestation & Deliveries</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {activePregnancies.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('heats')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'heats'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:text-text'
            }`}
          >
            <Flame size={16} />
            <span>Heat Cycles (&quot;Heat Circles&quot;)</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {heats.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('breedings')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'breedings'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:text-text'
            }`}
          >
            <Users size={16} />
            <span>Mating & Insemination Logs</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {breedings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('births')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'births'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:text-text'
            }`}
          >
            <CheckCircle2 size={16} />
            <span>Birth Archive & Offspring</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {births.length}
            </span>
          </button>
        </nav>
      </div>

      {/* TAB 1: ACTIVE PREGNANCIES */}
      {activeTab === 'pregnancies' && (
        <div className="space-y-4">
          {activePregnancies.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {activePregnancies.map((b) => {
                const bio = getBiology(b.dam.species)
                const speciesKey = (b.dam.species || 'OTHER') as Species

                const breedTime = new Date(b.breedingDate).getTime()
                const daysElapsed = Math.max(0, Math.floor((nowMs - breedTime) / (24 * 60 * 60 * 1000)))
                const progressPct = Math.min(100, Math.round((daysElapsed / b.gestationDays) * 100))

                const expectedFormatted = b.expectedDeliveryDate
                  ? new Intl.DateTimeFormat('en-NG', {
                      dateStyle: 'medium',
                      timeZone: 'Africa/Lagos',
                    }).format(new Date(b.expectedDeliveryDate))
                  : 'Pending confirmation'

                const daysRemaining = b.expectedDeliveryDate
                  ? Math.ceil((new Date(b.expectedDeliveryDate).getTime() - nowMs) / (24 * 60 * 60 * 1000))
                  : null

                return (
                  <article
                    key={b.id}
                    className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:shadow-md space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl border border-border/50"
                          style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                        >
                          {SPECIES_ICONS[speciesKey] || '🐾'}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-text text-base">{b.dam.name}</h3>
                            <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                              {bio.femaleTerm} Expecting
                            </span>
                          </div>
                          <p className="text-xs text-text-sub mt-0.5">
                            Mated with: <strong>{b.sire ? b.sire.name : b.sireName || 'External Sire'}</strong>
                          </p>
                        </div>
                      </div>

                      <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800">
                        {daysRemaining !== null
                          ? daysRemaining <= 0
                            ? 'Due any moment!'
                            : `${daysRemaining} days left`
                          : 'Pending'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-text-sub">
                          Gestation Progress: Day {daysElapsed} of {b.gestationDays}
                        </span>
                        <span className="font-bold text-text">{progressPct}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg border border-border">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-bg p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-text-sub">Expected {bio.deliveryTerm}:</span>
                        <strong className="text-text">{expectedFormatted}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-sub">Breeding Method:</span>
                        <span className="font-medium text-text">
                          {b.method === 'ARTIFICIAL_INSEMINATION' ? 'Artificial Insemination (AI)' : 'Natural Mating'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTargetBreedingForDelivery(b)
                        setDeliveryDamId(b.damId)
                        setShowLogDeliveryModal(true)
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
                    >
                      <Baby size={15} />
                      Log {bio.deliveryTerm} / Litter Delivery
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
              <Baby size={32} className="mx-auto text-primary/60" />
              <h3 className="mt-2 text-sm font-bold text-text">No active pregnancies recorded</h3>
              <p className="mt-1 text-xs text-text-sub">
                Record a mating or insemination event to track gestation curves and expected delivery dates.
              </p>
              <button
                type="button"
                onClick={() => setShowLogMatingModal(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
              >
                <Plus size={14} /> Record Mating / Insemination
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HEAT CYCLES */}
      {activeTab === 'heats' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-sub">
              Monitor estrus symptoms, detect standing heat, and predict recurrence cycles across companion pets and livestock.
            </p>
            <button
              type="button"
              onClick={() => setShowLogHeatModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
            >
              <Plus size={14} /> Log Heat Cycle
            </button>
          </div>

          {heats.length > 0 ? (
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
              {heats.map((h) => {
                const bio = getBiology(h.animal.species)
                const startFormatted = new Intl.DateTimeFormat('en-NG', {
                  dateStyle: 'medium',
                  timeZone: 'Africa/Lagos',
                }).format(new Date(h.startDate))

                const nextExpectedFormatted = h.nextExpectedHeat
                  ? new Intl.DateTimeFormat('en-NG', {
                      dateStyle: 'medium',
                      timeZone: 'Africa/Lagos',
                    }).format(new Date(h.nextExpectedHeat))
                  : 'Seasonal / Induced'

                return (
                  <div key={h.id} className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                        <Flame size={18} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-text text-sm sm:text-base">{h.animal.name}</h4>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            {h.animal.species} · {bio.femaleTerm}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              h.status === 'ACTIVE'
                                ? 'bg-rose-100 text-rose-800'
                                : h.status === 'MATED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {h.status}
                          </span>
                        </div>
                        <p className="text-xs text-text-sub mt-1">
                          Heat Started: <strong>{startFormatted}</strong>
                          {h.signsObserved ? ` · Signs: ${h.signsObserved}` : ''}
                        </p>
                        {h.notes && <p className="text-xs text-text-sub mt-1">{h.notes}</p>}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-semibold text-text-sub uppercase tracking-wider block">
                        Next Cycle Recurrence (~{bio.estrusCycleDays || '—'} days)
                      </span>
                      <strong className="text-sm font-bold text-text">{nextExpectedFormatted}</strong>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
              <Flame size={30} className="mx-auto text-rose-500/60" />
              <h3 className="mt-2 text-sm font-bold text-text">No heat cycles recorded</h3>
              <p className="mt-1 text-xs text-text-sub">
                Track female estrus cycles to predict optimal mating windows and artificial insemination timing.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BREEDINGS / MATING */}
      {activeTab === 'breedings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-sub">
              Historical logs of natural mating, stud services, and artificial insemination records.
            </p>
            <button
              type="button"
              onClick={() => setShowLogMatingModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
            >
              <Plus size={14} /> Record Mating
            </button>
          </div>

          {breedings.length > 0 ? (
            <div className="grid gap-3.5">
              {breedings.map((b) => {
                const dateFormatted = new Intl.DateTimeFormat('en-NG', {
                  dateStyle: 'medium',
                  timeZone: 'Africa/Lagos',
                }).format(new Date(b.breedingDate))

                return (
                  <article
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-text font-bold text-sm sm:text-base">
                          {b.dam.name} × {b.sire ? b.sire.name : b.sireName || 'External Sire'}
                        </strong>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {b.pregnancyStatus}
                        </span>
                      </div>
                      <p className="text-xs text-text-sub mt-0.5">
                        Mated on {dateFormatted} ·{' '}
                        {b.method === 'ARTIFICIAL_INSEMINATION' ? 'AI Procedure' : 'Natural Mount'}
                        {b.technicianName ? ` by ${b.technicianName}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {b.costNaira && (
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                          ₦{b.costNaira.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
              <Users size={30} className="mx-auto text-primary/60" />
              <h3 className="mt-2 text-sm font-bold text-text">No mating records yet</h3>
              <p className="mt-1 text-xs text-text-sub">
                Record breeding events to monitor conception rates and build animal pedigrees.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BIRTH ARCHIVE */}
      {activeTab === 'births' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-sub">
              Historical records of delivered litters, kids, calves, and survival metrics.
            </p>
          </div>

          {births.length > 0 ? (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {births.map((br) => {
                const birthFormatted = new Intl.DateTimeFormat('en-NG', {
                  dateStyle: 'medium',
                  timeZone: 'Africa/Lagos',
                }).format(new Date(br.birthDate))

                return (
                  <article
                    key={br.id}
                    className="rounded-2xl border border-border bg-surface p-4 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <span className="font-bold text-text text-sm">
                        {br.dam ? br.dam.name : 'Mother'} Delivery
                      </span>
                      <span className="text-xs text-text-sub">{birthFormatted}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-xl bg-bg p-2 border border-border">
                        <span className="text-text-sub text-[10px] block">Born Alive</span>
                        <strong className="text-emerald-700 text-sm font-black">{br.bornAlive}</strong>
                      </div>
                      <div className="rounded-xl bg-bg p-2 border border-border">
                        <span className="text-text-sub text-[10px] block">Stillborn</span>
                        <strong className="text-red-700 text-sm font-black">{br.stillborn}</strong>
                      </div>
                      <div className="rounded-xl bg-bg p-2 border border-border">
                        <span className="text-text-sub text-[10px] block">Sex Ratio</span>
                        <span className="text-text text-xs font-bold block mt-0.5">
                          {br.malesCount}M / {br.femalesCount}F
                        </span>
                      </div>
                    </div>

                    {br.deliveryNotes && (
                      <p className="text-xs text-text-sub italic">“{br.deliveryNotes}”</p>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
              <CheckCircle2 size={30} className="mx-auto text-primary/60" />
              <h3 className="mt-2 text-sm font-bold text-text">No delivery records yet</h3>
              <p className="mt-1 text-xs text-text-sub">
                Completed deliveries and births will appear here with litter survival statistics.
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: LOG HEAT */}
      {showLogHeatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitHeat}
            className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-text flex items-center gap-2">
                <Flame size={16} className="text-rose-600" />
                Log Estrus / Heat Cycle
              </h3>
              <button
                type="button"
                onClick={() => setShowLogHeatModal(false)}
                className="text-text-sub hover:text-text"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Female Animal (Dam) *
              <select
                required
                value={heatAnimalId}
                onChange={(e) => setHeatAnimalId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                {females.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.species})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Heat Start Date *
              <input
                type="date"
                required
                max={today}
                value={heatStartDate}
                onChange={(e) => setHeatStartDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Observed Signs
              <input
                value={heatSigns}
                onChange={(e) => setHeatSigns(e.target.value)}
                placeholder="e.g. Standing heat, vocalization, mucus discharge"
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Notes (optional)
              <input
                value={heatNotes}
                onChange={(e) => setHeatNotes(e.target.value)}
                placeholder="e.g. Plan for artificial insemination tomorrow morning"
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowLogHeatModal(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Flame size={14} />}
                {saving ? 'Saving...' : 'Save Heat Log'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: RECORD MATING */}
      {showLogMatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitMating}
            className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-text flex items-center gap-2">
                <Heart size={16} className="text-primary" />
                Record Mating / Insemination
              </h3>
              <button
                type="button"
                onClick={() => setShowLogMatingModal(false)}
                className="text-text-sub hover:text-text"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Female Animal (Dam) *
              <select
                required
                value={matingDamId}
                onChange={(e) => setMatingDamId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                {females.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.species})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Sire (Male in your account)
              <select
                value={matingSireId}
                onChange={(e) => setMatingSireId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                <option value="">External Sire / Unknown</option>
                {males.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.species})
                  </option>
                ))}
              </select>
            </label>

            {!matingSireId && (
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                External Sire / Stud Name
                <input
                  value={matingSireExternalName}
                  onChange={(e) => setMatingSireExternalName(e.target.value)}
                  placeholder="e.g. Champion Max of Vom Stud"
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Mating Date *
                <input
                  type="date"
                  required
                  max={today}
                  value={matingDate}
                  onChange={(e) => setMatingDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Breeding Method *
                <select
                  value={matingMethod}
                  onChange={(e) => setMatingMethod(e.target.value as 'NATURAL' | 'ARTIFICIAL_INSEMINATION')}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                >
                  <option value="NATURAL">Natural Mating</option>
                  <option value="ARTIFICIAL_INSEMINATION">Artificial Insemination</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                AI Tech / Handler
                <input
                  value={matingTechnician}
                  onChange={(e) => setMatingTechnician(e.target.value)}
                  placeholder="e.g. Dr. Adamu"
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Cost in Naira (₦)
                <input
                  type="number"
                  min="0"
                  value={matingCost}
                  onChange={(e) => setMatingCost(e.target.value)}
                  placeholder="e.g. 15000"
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowLogMatingModal(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {saving ? 'Saving...' : 'Record Mating'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: LOG BIRTH / DELIVERY */}
      {showLogDeliveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitDelivery}
            className="w-full max-w-lg rounded-3xl border border-border bg-surface p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-text flex items-center gap-2">
                <Baby size={16} className="text-primary" />
                Record Birth / Litter Delivery
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowLogDeliveryModal(false)
                  setTargetBreedingForDelivery(null)
                }}
                className="text-text-sub hover:text-text"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <p className="text-xs text-text-sub">
              Mother / Dam:{' '}
              <strong className="text-text">
                {targetBreedingForDelivery
                  ? targetBreedingForDelivery.dam.name
                  : females.find((f) => f.id === deliveryDamId)?.name || 'Selected Female'}
              </strong>
            </p>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Delivery Date *
              <input
                type="date"
                required
                max={today}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Total Born *
                <input
                  type="number"
                  min="1"
                  required
                  value={totalBorn}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 1
                    setTotalBorn(val)
                    setBornAlive(Math.max(0, val - stillborn))
                  }}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Born Alive *
                <input
                  type="number"
                  min="0"
                  required
                  value={bornAlive}
                  onChange={(e) => setBornAlive(parseInt(e.target.value, 10) || 0)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Males
                <input
                  type="number"
                  min="0"
                  value={malesCount}
                  onChange={(e) => setMalesCount(parseInt(e.target.value, 10) || 0)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Females
                <input
                  type="number"
                  min="0"
                  value={femalesCount}
                  onChange={(e) => setFemalesCount(parseInt(e.target.value, 10) || 0)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Delivery Notes
              <input
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="e.g. Unassisted delivery, strong suckling reflexes"
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Auto-Add Offspring to Account */}
            <label className="flex items-start gap-3 rounded-xl border border-border bg-bg p-3.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={autoAddOffspring}
                onChange={(e) => setAutoAddOffspring(e.target.checked)}
                className="rounded text-primary focus:ring-primary h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-bold text-text block">
                  Automatically Add Liveborn Offspring to My Herd ({bornAlive})
                </span>
                <span className="text-text-sub text-[11px] block mt-0.5">
                  Creates animal profiles with mother ({targetBreedingForDelivery?.dam.name}) and father linked as parents!
                </span>
              </div>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setShowLogDeliveryModal(false)
                  setTargetBreedingForDelivery(null)
                }}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Baby size={14} />}
                {saving ? 'Processing...' : 'Confirm Delivery'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
