'use client'

import { useState } from 'react'
import {
  Stethoscope,
  Plus,
  Calendar,
  AlertCircle,
  Clock,
  Trash2,
  DollarSign,
  UserCheck,
  CheckCircle2,
  Loader2,
  Filter,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'

export type TreatmentType = 'DEWORMING' | 'SURGERY' | 'INJURY' | 'ILLNESS' | 'CHECKUP' | 'OTHER'

export interface TreatmentRecord {
  id: string
  animalId: string
  type: TreatmentType
  title: string
  diagnosis?: string | null
  treatmentGiven?: string | null
  veterinarianName?: string | null
  clinicName?: string | null
  costNaira?: number | null
  outcome?: string | null
  datePerformed: string
  followUpDate?: string | null
  followUpNotes?: string | null
  animal?: {
    id: string
    name: string
    species: string
    breed?: string | null
    groupId?: string | null
    group?: { id: string; name: string } | null
  }
}

interface TreatmentManagerProps {
  initialTreatments: TreatmentRecord[]
  animals: {
    id: string
    name: string
    species: string
    breed?: string | null
    groupId?: string | null
  }[]
}

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

const TREATMENT_BADGES: Record<TreatmentType, { label: string; bg: string; text: string }> = {
  DEWORMING: { label: 'Deworming', bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800' },
  CHECKUP: { label: 'Checkup', bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800' },
  ILLNESS: { label: 'Illness', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-800' },
  INJURY: { label: 'Injury', bg: 'bg-rose-50 border-rose-200', text: 'text-rose-800' },
  SURGERY: { label: 'Surgery', bg: 'bg-purple-50 border-purple-200', text: 'text-purple-800' },
  OTHER: { label: 'Other', bg: 'bg-slate-50 border-slate-200', text: 'text-slate-800' },
}

export default function TreatmentManager({ initialTreatments, animals }: TreatmentManagerProps) {
  const [treatments, setTreatments] = useState<TreatmentRecord[]>(initialTreatments)
  const [filterType, setFilterType] = useState<string>('ALL')
  const [filterAnimalId, setFilterAnimalId] = useState<string>('ALL')
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '')
  const [formType, setFormType] = useState<TreatmentType>('DEWORMING')
  const [formTitle, setFormTitle] = useState('')
  const [formDiagnosis, setFormDiagnosis] = useState('')
  const [formTreatmentGiven, setFormTreatmentGiven] = useState('')
  const [formVeterinarian, setFormVeterinarian] = useState('')
  const [formClinic, setFormClinic] = useState('')
  const [formCostNaira, setFormCostNaira] = useState('')
  const [formOutcome, setFormOutcome] = useState('Recovered')
  const [formDatePerformed, setFormDatePerformed] = useState(today)
  const [formFollowUpDate, setFormFollowUpDate] = useState('')
  const [formFollowUpNotes, setFormFollowUpNotes] = useState('')

  const filteredTreatments = treatments.filter((t) => {
    if (filterType !== 'ALL' && t.type !== filterType) return false
    if (filterAnimalId !== 'ALL' && t.animalId !== filterAnimalId) return false
    return true
  })

  // Quick type preset helper
  function handleSelectType(type: TreatmentType) {
    setFormType(type)
    if (type === 'DEWORMING' && !formTitle) {
      setFormTitle('Routine Deworming (Anthelmintic)')
    } else if (type === 'CHECKUP' && !formTitle) {
      setFormTitle('Routine Wellness Checkup')
    }
  }

  async function handleAddTreatment(e: React.FormEvent) {
    e.preventDefault()
    if (!formAnimalId) {
      setError('Select an animal.')
      return
    }
    if (!formTitle.trim()) {
      setError('Enter a treatment title.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/health/treatments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalId: formAnimalId,
          type: formType,
          title: formTitle.trim(),
          diagnosis: formDiagnosis.trim() || undefined,
          treatmentGiven: formTreatmentGiven.trim() || undefined,
          veterinarianName: formVeterinarian.trim() || undefined,
          clinicName: formClinic.trim() || undefined,
          costNaira: formCostNaira ? parseInt(formCostNaira, 10) : undefined,
          outcome: formOutcome.trim() || undefined,
          datePerformed: formDatePerformed,
          followUpDate: formFollowUpDate || undefined,
          followUpNotes: formFollowUpNotes.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to record treatment.')

      setTreatments((prev) => [data.treatment, ...prev])
      setShowAddForm(false)
      // Reset form
      setFormTitle('')
      setFormDiagnosis('')
      setFormTreatmentGiven('')
      setFormCostNaira('')
      setFormFollowUpDate('')
      setFormFollowUpNotes('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error recording treatment')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(treatmentId: string) {
    if (!confirm('Are you sure you want to delete this treatment record?')) return
    setDeletingId(treatmentId)
    try {
      const res = await fetch(`/api/health/treatments/${treatmentId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete treatment record')
      setTreatments((prev) => prev.filter((t) => t.id !== treatmentId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error deleting treatment')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Action Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter by Animal */}
          <select
            value={filterAnimalId}
            onChange={(e) => setFilterAnimalId(e.target.value)}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text outline-none"
          >
            <option value="ALL">All Animals</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.species})
              </option>
            ))}
          </select>

          {/* Filter by Type */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text outline-none"
          >
            <option value="ALL">All Treatment Types</option>
            <option value="DEWORMING">Deworming</option>
            <option value="CHECKUP">Checkup</option>
            <option value="ILLNESS">Illness</option>
            <option value="INJURY">Injury</option>
            <option value="SURGERY">Surgery</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
        >
          <Plus size={15} />
          {showAddForm ? 'Cancel Form' : 'Log Treatment / Deworming'}
        </button>
      </div>

      {/* Add Treatment Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddTreatment}
          className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4 animate-in fade-in duration-200"
        >
          <div className="border-b border-border pb-3">
            <h3 className="text-sm font-bold text-text flex items-center gap-2">
              <Stethoscope size={16} className="text-primary" />
              Log Veterinary Care, Medication, or Deworming
            </h3>
            <p className="text-xs text-text-sub mt-0.5">
              Keep a complete medical record for health traceability and vet consultations.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Target Animal */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Animal *
              <select
                required
                value={formAnimalId}
                onChange={(e) => setFormAnimalId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species})
                  </option>
                ))}
              </select>
            </label>

            {/* Treatment Type */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Treatment Category *
              <select
                value={formType}
                onChange={(e) => handleSelectType(e.target.value as TreatmentType)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                <option value="DEWORMING">Deworming (Anthelmintic)</option>
                <option value="CHECKUP">General Wellness Checkup</option>
                <option value="ILLNESS">Illness / Infection Care</option>
                <option value="INJURY">Injury / Wound Dressing</option>
                <option value="SURGERY">Surgery / Castration / Procedure</option>
                <option value="OTHER">Other Clinical Procedure</option>
              </select>
            </label>

            {/* Title */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Treatment Title *
              <input
                required
                maxLength={150}
                placeholder="e.g. Levamisole Deworming, Tick Bath"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Date Performed */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Date Administered *
              <input
                type="date"
                max={today}
                required
                value={formDatePerformed}
                onChange={(e) => setFormDatePerformed(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Diagnosis / Reason */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Diagnosis / Clinical Notes
              <input
                maxLength={200}
                placeholder="e.g. Seasonal routine, cough symptoms"
                value={formDiagnosis}
                onChange={(e) => setFormDiagnosis(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Treatment / Medication Given */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Medication / Dosage Given
              <input
                maxLength={200}
                placeholder="e.g. Ivermectin 1% 1ml SC, Oxytetracycline"
                value={formTreatmentGiven}
                onChange={(e) => setFormTreatmentGiven(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Vet Name */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Administered By / Veterinarian
              <input
                maxLength={100}
                placeholder="e.g. Dr. Aliyu or Self-administered"
                value={formVeterinarian}
                onChange={(e) => setFormVeterinarian(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Clinic / Location */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Clinic or Farm Location
              <input
                maxLength={100}
                placeholder="e.g. Vet Care Clinic Ikeja, Farm Pen"
                value={formClinic}
                onChange={(e) => setFormClinic(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Cost in Naira */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Cost in Naira (₦)
              <input
                type="number"
                min="0"
                placeholder="e.g. 5000"
                value={formCostNaira}
                onChange={(e) => setFormCostNaira(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Follow-up Date */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Follow-up Date (optional)
              <input
                type="date"
                min={today}
                value={formFollowUpDate}
                onChange={(e) => setFormFollowUpDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Outcome */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Outcome / Status
              <select
                value={formOutcome}
                onChange={(e) => setFormOutcome(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                <option value="Recovered">Recovered / Routine Complete</option>
                <option value="Ongoing">Ongoing Observation</option>
                <option value="Referred">Referred to Specialist</option>
                <option value="Unresolved">Needs Follow-up</option>
              </select>
            </label>

            {/* Follow-up Notes */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub sm:col-span-2 lg:col-span-1">
              Follow-up Action Notes
              <input
                maxLength={250}
                placeholder="e.g. Inspect incision site in 7 days"
                value={formFollowUpNotes}
                onChange={(e) => setFormFollowUpNotes(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text hover:bg-surface-raised transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {saving ? 'Saving...' : 'Save Treatment Record'}
            </button>
          </div>
        </form>
      )}

      {/* Treatments List */}
      {filteredTreatments.length > 0 ? (
        <div className="grid gap-4">
          {filteredTreatments.map((t) => {
            const badge = TREATMENT_BADGES[t.type] || TREATMENT_BADGES.OTHER
            const animalName = t.animal?.name || 'Animal'
            const speciesKey = (t.animal?.species || 'OTHER') as Species

            const dateFormatted = new Intl.DateTimeFormat('en-NG', {
              dateStyle: 'medium',
              timeZone: 'Africa/Lagos',
            }).format(new Date(t.datePerformed))

            const followUpFormatted = t.followUpDate
              ? new Intl.DateTimeFormat('en-NG', {
                  dateStyle: 'medium',
                  timeZone: 'Africa/Lagos',
                }).format(new Date(t.followUpDate))
              : null

            const isFollowUpDueSoon =
              t.followUpDate &&
              new Date(t.followUpDate).getTime() >= new Date().getTime() &&
              new Date(t.followUpDate).getTime() <= new Date().getTime() + 7 * 24 * 60 * 60 * 1000

            return (
              <article
                key={t.id}
                className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3.5">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-lg border border-border/50 shrink-0"
                      style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                    >
                      {SPECIES_ICONS[speciesKey] || '🐾'}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-text text-sm sm:text-base">{t.title}</h4>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.bg} ${badge.text}`}
                        >
                          {badge.label}
                        </span>
                        {t.outcome && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            {t.outcome}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-sub mt-0.5">
                        For <strong className="text-text">{animalName}</strong>
                        {t.animal?.group ? ` (${t.animal.group.name})` : ''} · Administered on{' '}
                        {dateFormatted}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {t.costNaira !== null && t.costNaira !== undefined && (
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                        ₦{t.costNaira.toLocaleString()}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      disabled={deletingId === t.id}
                      className="rounded-lg p-1.5 text-text-sub hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete record"
                    >
                      {deletingId === t.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="mt-3.5 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
                  {t.diagnosis && (
                    <div>
                      <span className="font-semibold text-text-sub block">Diagnosis / Symptoms:</span>
                      <span className="text-text mt-0.5 block">{t.diagnosis}</span>
                    </div>
                  )}

                  {t.treatmentGiven && (
                    <div>
                      <span className="font-semibold text-text-sub block">Treatment / Medication:</span>
                      <span className="text-text mt-0.5 block font-medium">{t.treatmentGiven}</span>
                    </div>
                  )}

                  {(t.veterinarianName || t.clinicName) && (
                    <div>
                      <span className="font-semibold text-text-sub block">Veterinarian / Provider:</span>
                      <span className="text-text mt-0.5 block">
                        {[t.veterinarianName, t.clinicName].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Follow-up banner if exists */}
                {followUpFormatted && (
                  <div
                    className={`mt-3.5 flex items-center justify-between rounded-xl px-3.5 py-2 text-xs border ${
                      isFollowUpDueSoon
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-border bg-bg text-text-sub'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock size={14} className={isFollowUpDueSoon ? 'text-amber-600' : ''} />
                      <span>
                        Follow-up Scheduled:{' '}
                        <strong className="text-text">{followUpFormatted}</strong>
                        {t.followUpNotes ? ` — ${t.followUpNotes}` : ''}
                      </span>
                    </div>

                    {isFollowUpDueSoon && (
                      <span className="font-bold text-[10px] uppercase tracking-wider text-amber-700">
                        Due this week
                      </span>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <Stethoscope size={28} className="mx-auto text-primary/60" />
          <h4 className="mt-2 text-sm font-bold text-text">No treatment records found</h4>
          <p className="mt-1 text-xs text-text-sub">
            Log routine deworming doses, medical visits, or medications given to your animals.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <Plus size={14} /> Log First Treatment
          </button>
        </div>
      )}
    </div>
  )
}
