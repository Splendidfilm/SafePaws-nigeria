'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Activity,
  Syringe,
  Stethoscope,
  Scale,
  Users,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus,
  ClipboardList,
  Download,
} from 'lucide-react'
import VaccinationManager, { VaccinationRecord, VaccinationTemplate } from './VaccinationManager'
import TreatmentManager, { TreatmentRecord } from './TreatmentManager'
import WeightTracker, { AnimalWithWeights } from './WeightTracker'
import BatchHealthActionModal from './BatchHealthActionModal'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'
import { exportHealthRecordsToCsv } from '@/lib/exportUtils'
import { cacheVaccinations, cacheTreatments } from '@/lib/offline/db'

interface AnimalProfile {
  id: string
  name: string
  species: Species | string
  breed?: string | null
  photoUrl?: string | null
  weightKg?: number | null
  earTagNumber?: string | null
  microchipId?: string | null
  colour?: string | null
  allergies?: string | null
  medicalNotes?: string | null
  dateOfBirth?: string | null
  groupId?: string | null
  group?: { id: string; name: string } | null
}

interface GroupInfo {
  id: string
  name: string
  description?: string | null
  _count?: { animals: number }
  animals?: { id: string; name: string; species: string }[]
}

interface HealthHubProps {
  initialAnimals: AnimalProfile[]
  initialVaccinations: VaccinationRecord[]
  initialTreatments: TreatmentRecord[]
  initialWeights: AnimalWithWeights[]
  templates: VaccinationTemplate[]
  groups: GroupInfo[]
  hasLivestock: boolean
}

export default function HealthHub({
  initialAnimals,
  initialVaccinations,
  initialTreatments,
  initialWeights,
  templates,
  groups,
  hasLivestock,
}: HealthHubProps) {
  const [activeTab, setActiveTab] = useState<'vaccinations' | 'treatments' | 'weight' | 'profiles'>('vaccinations')
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [animalsState, setAnimalsState] = useState<AnimalProfile[]>(initialAnimals)

  useEffect(() => {
    if (initialVaccinations.length > 0) void cacheVaccinations(initialVaccinations)
    if (initialTreatments.length > 0) void cacheTreatments(initialTreatments)
  }, [initialVaccinations, initialTreatments])

  const nowTime = new Date().getTime()
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000

  // Calculate high-level health intelligence stats
  const overdueVaccinations = initialVaccinations.filter((v) => {
    if (!v.nextDueDate) return false
    return new Date(v.nextDueDate).getTime() < nowTime
  })

  const dueSoonVaccinations = initialVaccinations.filter((v) => {
    if (!v.nextDueDate) return false
    const t = new Date(v.nextDueDate).getTime()
    return t >= nowTime && t <= nowTime + thirtyDaysMs
  })

  const upcomingFollowUps = initialTreatments.filter((t) => {
    if (!t.followUpDate) return false
    const ft = new Date(t.followUpDate).getTime()
    return ft >= nowTime && ft <= nowTime + 7 * 24 * 60 * 60 * 1000
  })

  function handleWeightUpdated(animalId: string, newWeight: number) {
    setAnimalsState((prev) =>
      prev.map((a) => (a.id === animalId ? { ...a, weightKg: newWeight } : a))
    )
  }

  const noun = hasLivestock ? 'Livestock & Animals' : 'Pets'

  return (
    <div className="w-full space-y-6">
      {/* Top Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary mb-2">
            <Activity size={14} />
            <span>Health & Veterinary Records</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-text">
            {hasLivestock ? 'Animal Health & Flock Care' : 'Pet Health & Wellness'}
          </h1>
          <p className="mt-1 text-sm text-text-sub">
            Track immunizations, routine deworming, growth weights, and clinical care for your {noun.toLowerCase()}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportHealthRecordsToCsv(initialVaccinations, initialTreatments)}
            disabled={initialVaccinations.length === 0 && initialTreatments.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition disabled:opacity-50"
            title="Download CSV spreadsheet of immunizations & treatments"
          >
            <Download size={14} className="text-primary" />
            <span>Export CSV</span>
          </button>

          {groups.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBatchModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-4 py-2.5 text-xs font-bold text-text hover:bg-surface-raised shadow-sm transition"
            >
              <Users size={15} className="text-primary" />
              Group Batch Action
            </button>
          )}

          <Link
            href="/dashboard/pets"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <Plus size={15} />
            <span>Add Profile</span>
          </Link>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid gap-3.5 grid-cols-2 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Active {hasLivestock ? 'Animals' : 'Pets'}
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{animalsState.length}</span>
            {groups.length > 0 && (
              <span className="text-xs text-text-sub font-medium">
                across {groups.length} group{groups.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Vaccines Given
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{initialVaccinations.length}</span>
            <span className="text-xs text-emerald-700 font-medium">Logged</span>
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-sm ${
            overdueVaccinations.length > 0
              ? 'border-red-200 bg-red-50/50'
              : dueSoonVaccinations.length > 0
                ? 'border-amber-200 bg-amber-50/50'
                : 'border-border bg-surface'
          }`}
        >
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Boosters Due
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black ${
                overdueVaccinations.length > 0
                  ? 'text-red-600'
                  : dueSoonVaccinations.length > 0
                    ? 'text-amber-600'
                    : 'text-text'
              }`}
            >
              {overdueVaccinations.length + dueSoonVaccinations.length}
            </span>
            <span className="text-xs font-semibold">
              {overdueVaccinations.length > 0
                ? `${overdueVaccinations.length} Overdue`
                : dueSoonVaccinations.length > 0
                  ? 'Due within 30d'
                  : 'All up to date'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block">
            Treatments & Deworming
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-text">{initialTreatments.length}</span>
            <span className="text-xs text-text-sub font-medium">Doses & visits</span>
          </div>
        </div>
      </div>

      {/* Actionable Warning / Due Soon Alert Banner */}
      {(overdueVaccinations.length > 0 || upcomingFollowUps.length > 0) && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-200 text-amber-900 font-bold shrink-0">
              <AlertTriangle size={15} />
            </span>
            <div>
              <strong className="font-bold text-amber-950 block sm:inline mr-1">
                Clinical Attention Needed:
              </strong>
              <span>
                {[
                  overdueVaccinations.length > 0
                    ? `${overdueVaccinations.length} vaccination booster${
                        overdueVaccinations.length === 1 ? ' is' : 's are'
                      } overdue`
                    : null,
                  upcomingFollowUps.length > 0
                    ? `${upcomingFollowUps.length} treatment follow-up${
                        upcomingFollowUps.length === 1 ? '' : 's'
                      } due this week`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' and ')}
                .
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab(overdueVaccinations.length > 0 ? 'vaccinations' : 'treatments')}
            className="rounded-lg bg-amber-900 px-3 py-1.5 font-bold text-white hover:bg-amber-950 transition shrink-0"
          >
            Review Now
          </button>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="border-b border-border">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto scrollbar-none" aria-label="Tabs">
          <button
            type="button"
            onClick={() => setActiveTab('vaccinations')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'vaccinations'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:border-border-strong hover:text-text'
            }`}
          >
            <Syringe size={16} />
            <span>Vaccinations</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {initialVaccinations.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('treatments')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'treatments'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:border-border-strong hover:text-text'
            }`}
          >
            <Stethoscope size={16} />
            <span>Treatments & Deworming</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {initialTreatments.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('weight')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'weight'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:border-border-strong hover:text-text'
            }`}
          >
            <Scale size={16} />
            <span>Growth & Weight Tracker</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profiles')}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-3 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'profiles'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-sub hover:border-border-strong hover:text-text'
            }`}
          >
            <ClipboardList size={16} />
            <span>Care Profiles & Tags</span>
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] text-text-sub border border-border">
              {animalsState.length}
            </span>
          </button>
        </nav>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'vaccinations' && (
          <VaccinationManager
            initialVaccinations={initialVaccinations}
            templates={templates}
            animals={animalsState.map((a) => ({
              id: a.id,
              name: a.name,
              species: a.species,
              breed: a.breed,
              groupId: a.groupId,
            }))}
          />
        )}

        {activeTab === 'treatments' && (
          <TreatmentManager
            initialTreatments={initialTreatments}
            animals={animalsState.map((a) => ({
              id: a.id,
              name: a.name,
              species: a.species,
              breed: a.breed,
              groupId: a.groupId,
            }))}
          />
        )}

        {activeTab === 'weight' && (
          <WeightTracker
            animals={initialWeights}
            onWeightUpdated={handleWeightUpdated}
          />
        )}

        {activeTab === 'profiles' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {animalsState.map((animal) => {
              const speciesKey = (animal.species || 'OTHER') as Species
              return (
                <article
                  key={animal.id}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3 border-b border-border pb-4">
                    {animal.photoUrl ? (
                      <img
                        src={animal.photoUrl}
                        alt=""
                        className="h-14 w-14 rounded-xl object-cover border border-border"
                      />
                    ) : (
                      <span
                        className="flex h-14 w-14 items-center justify-center rounded-xl text-2xl border border-border/50 shrink-0"
                        style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                      >
                        {SPECIES_ICONS[speciesKey] || '🐾'}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-text truncate">{animal.name}</h3>
                        {animal.group && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {animal.group.name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs capitalize text-text-sub mt-0.5">
                        {[
                          animal.breed || speciesKey.toLowerCase(),
                          animal.earTagNumber ? `Tag: ${animal.earTagNumber}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="font-semibold text-text-sub">Current Weight</dt>
                      <dd className="mt-1 font-bold text-text">
                        {animal.weightKg ? `${animal.weightKg} kg` : 'Not recorded'}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-semibold text-text-sub">Birth / Hatch Date</dt>
                      <dd className="mt-1 text-text">
                        {animal.dateOfBirth
                          ? new Intl.DateTimeFormat('en-NG', {
                              dateStyle: 'medium',
                              timeZone: 'Africa/Lagos',
                            }).format(new Date(animal.dateOfBirth))
                          : 'Not added'}
                      </dd>
                    </div>

                    {animal.microchipId && (
                      <div>
                        <dt className="font-semibold text-text-sub">Microchip ID</dt>
                        <dd className="mt-1 font-mono text-text">{animal.microchipId}</dd>
                      </div>
                    )}

                    {animal.colour && (
                      <div>
                        <dt className="font-semibold text-text-sub">Colour / Markings</dt>
                        <dd className="mt-1 text-text">{animal.colour}</dd>
                      </div>
                    )}

                    <div className="col-span-2">
                      <dt className="font-semibold text-text-sub">Allergies & Sensitivities</dt>
                      <dd className="mt-1 text-text">{animal.allergies || 'None recorded'}</dd>
                    </div>

                    <div className="col-span-2">
                      <dt className="font-semibold text-text-sub">Medical & Care Notes</dt>
                      <dd className="mt-1 whitespace-pre-wrap text-text">
                        {animal.medicalNotes || 'No notes added'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                    <Link
                      href="/dashboard/pets"
                      className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                    >
                      Edit Identification & Care <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Batch Action Modal */}
      <BatchHealthActionModal
        isOpen={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        groups={groups}
        animals={animalsState}
        templates={templates}
        onSuccess={() => {
          // Re-load or refresh data
          window.location.reload()
        }}
      />
    </div>
  )
}
