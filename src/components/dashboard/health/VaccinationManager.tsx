'use client'

import { useState } from 'react'
import {
  Syringe,
  Plus,
  Calendar,
  AlertCircle,
  Clock,
  Trash2,
  CheckCircle2,
  Loader2,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  AlertTriangle,
  Camera,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'
import VetCardScannerModal from './VetCardScannerModal'
import AICareAdvisorCard from './AICareAdvisorCard'

export interface VaccinationRecord {
  id: string
  animalId: string
  templateId?: string | null
  vaccineName: string
  batchNumber?: string | null
  costNaira?: number | null
  dateAdministered: string
  nextDueDate?: string | null
  veterinarianName?: string | null
  notes?: string | null
  animal?: {
    id: string
    name: string
    species: string
    breed?: string | null
    groupId?: string | null
    group?: { id: string; name: string } | null
  }
  template?: {
    id: string
    vaccineName: string
    targetDisease?: string | null
    intervalMonths?: number | null
    isCore: boolean
  } | null
}

export interface VaccinationTemplate {
  id: string
  species: Species | string
  vaccineName: string
  description?: string | null
  targetDisease?: string | null
  recommendedAgeWeeks?: number | null
  intervalMonths?: number | null
  isCore: boolean
  source?: string | null
}

interface VaccinationManagerProps {
  initialVaccinations: VaccinationRecord[]
  templates: VaccinationTemplate[]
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

export default function VaccinationManager({
  initialVaccinations,
  templates,
  animals,
}: VaccinationManagerProps) {
  const [vaccinations, setVaccinations] = useState<VaccinationRecord[]>(initialVaccinations)
  const [filterAnimalId, setFilterAnimalId] = useState<string>('ALL')
  const [filterStatus, setFilterStatus] = useState<string>('ALL')
  const [showAddForm, setShowAddForm] = useState(false)
  const [showScannerModal, setShowScannerModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')
  const [formVaccineName, setFormVaccineName] = useState('')
  const [formBatchNumber, setFormBatchNumber] = useState('')
  const [formCostNaira, setFormCostNaira] = useState('')
  const [formDateAdministered, setFormDateAdministered] = useState(today)
  const [formNextDueDate, setFormNextDueDate] = useState('')
  const [formVeterinarian, setFormVeterinarian] = useState('')
  const [formNotes, setFormNotes] = useState('')

  const selectedAnimal = animals.find((a) => a.id === formAnimalId) || animals[0]

  // Filter templates matching the currently selected animal's species
  const animalTemplates = templates.filter(
    (t) => t.species === selectedAnimal?.species
  )

  // Auto-calculate next due date when template or administration date changes
  function handleTemplateSelect(templateId: string) {
    setSelectedTemplateId(templateId)
    if (!templateId) return

    const template = templates.find((t) => t.id === templateId)
    if (!template) return

    setFormVaccineName(template.vaccineName)

    if (template.intervalMonths && formDateAdministered) {
      const adminDate = new Date(formDateAdministered)
      adminDate.setMonth(adminDate.getMonth() + template.intervalMonths)
      const nextDueFormatted = adminDate.toISOString().split('T')[0]
      setFormNextDueDate(nextDueFormatted)
    }
  }

  function handleDateAdministeredChange(newDate: string) {
    setFormDateAdministered(newDate)
    if (selectedTemplateId) {
      const template = templates.find((t) => t.id === selectedTemplateId)
      if (template?.intervalMonths && newDate) {
        const adminDate = new Date(newDate)
        adminDate.setMonth(adminDate.getMonth() + template.intervalMonths)
        setFormNextDueDate(adminDate.toISOString().split('T')[0])
      }
    }
  }

  async function handleAddVaccination(e: React.FormEvent) {
    e.preventDefault()
    if (!formAnimalId) {
      setError('Select an animal.')
      return
    }
    if (!formVaccineName.trim()) {
      setError('Enter a vaccine name.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/health/vaccinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalId: formAnimalId,
          templateId: selectedTemplateId || undefined,
          vaccineName: formVaccineName.trim(),
          batchNumber: formBatchNumber.trim() || undefined,
          costNaira: formCostNaira ? parseInt(formCostNaira, 10) : undefined,
          dateAdministered: formDateAdministered,
          nextDueDate: formNextDueDate || undefined,
          veterinarianName: formVeterinarian.trim() || undefined,
          notes: formNotes.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to record vaccination.')

      setVaccinations((prev) => [data.vaccination, ...prev])
      setShowAddForm(false)
      // Reset form
      setSelectedTemplateId('')
      setFormVaccineName('')
      setFormBatchNumber('')
      setFormCostNaira('')
      setFormNextDueDate('')
      setFormVeterinarian('')
      setFormNotes('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error recording vaccination')
    } finally {
      setSaving(false)
    }
  }

  const nowTime = new Date().getTime()
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000

  const filteredVaccinations = vaccinations.filter((v) => {
    if (filterAnimalId !== 'ALL' && v.animalId !== filterAnimalId) return false

    if (filterStatus !== 'ALL') {
      if (!v.nextDueDate) {
        if (filterStatus === 'COMPLETED') return true
        return false
      }
      const dueTime = new Date(v.nextDueDate).getTime()
      const isOverdue = dueTime < nowTime
      const isDueSoon = dueTime >= nowTime && dueTime <= nowTime + thirtyDaysMs

      if (filterStatus === 'OVERDUE' && !isOverdue) return false
      if (filterStatus === 'DUE_SOON' && !isDueSoon) return false
      if (filterStatus === 'UP_TO_DATE' && (isOverdue || isDueSoon)) return false
    }

    return true
  })

  return (
    <div className="space-y-6">
      {/* AI Care Advisor Card for the Active Animal */}
      {(() => {
        const advisorAnimal =
          filterAnimalId !== 'ALL'
            ? animals.find((a) => a.id === filterAnimalId)
            : animals[0]
        if (!advisorAnimal) return null
        return (
          <AICareAdvisorCard
            animalId={advisorAnimal.id}
            animalName={advisorAnimal.name}
            species={advisorAnimal.species}
            breed={advisorAnimal.breed}
          />
        )
      })()}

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

          {/* Filter by Status */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="DUE_SOON">Due Soon (Next 30 Days)</option>
            <option value="OVERDUE">Overdue</option>
            <option value="UP_TO_DATE">Up to Date</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowScannerModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-2 text-xs font-bold text-primary shadow-sm hover:bg-primary/10 transition"
          >
            <Camera size={14} />
            Scan Vet Card (AI)
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <Plus size={15} />
            {showAddForm ? 'Cancel Form' : 'Log Vaccination'}
          </button>
        </div>
      </div>

      {/* Add Vaccination Modal/Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddVaccination}
          className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4 animate-in fade-in duration-200"
        >
          <div className="border-b border-border pb-3">
            <h3 className="text-sm font-bold text-text flex items-center gap-2">
              <Syringe size={16} className="text-primary" />
              Record Vaccine Administration
            </h3>
            <p className="text-xs text-text-sub mt-0.5">
              Select standard Nigerian veterinary guidelines or record a custom administration.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Animal Selector */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Target Animal *
              <select
                required
                value={formAnimalId}
                onChange={(e) => {
                  setFormAnimalId(e.target.value)
                  setSelectedTemplateId('')
                }}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species})
                  </option>
                ))}
              </select>
            </label>

            {/* Template Selector */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              <span className="flex items-center gap-1">
                <Sparkles size={13} className="text-amber-500" />
                Standard Template for {selectedAnimal?.species || 'Species'}
              </span>
              <select
                value={selectedTemplateId}
                onChange={(e) => handleTemplateSelect(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              >
                <option value="">Custom Vaccine Entry</option>
                {animalTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.vaccineName} {t.isCore ? '(Core)' : '(Optional)'}
                  </option>
                ))}
              </select>
            </label>

            {/* Vaccine Name */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Vaccine Name *
              <input
                required
                maxLength={100}
                placeholder="e.g. Rabies, Newcastle Disease (NDV), PPR"
                value={formVaccineName}
                onChange={(e) => setFormVaccineName(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Date Administered */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Date Administered *
              <input
                type="date"
                max={today}
                required
                value={formDateAdministered}
                onChange={(e) => handleDateAdministeredChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Next Due Date */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Next Due Date (Booster)
              <input
                type="date"
                value={formNextDueDate}
                onChange={(e) => setFormNextDueDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Batch Number */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Vial / Batch Number (optional)
              <input
                maxLength={50}
                placeholder="e.g. NVRI-2026-B44"
                value={formBatchNumber}
                onChange={(e) => setFormBatchNumber(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Cost in Naira */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Cost in Naira (₦)
              <input
                type="number"
                min="0"
                placeholder="e.g. 3500"
                value={formCostNaira}
                onChange={(e) => setFormCostNaira(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Veterinarian */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Administered By / Veterinarian
              <input
                maxLength={100}
                placeholder="e.g. Dr. Usman (NVRI) or Self"
                value={formVeterinarian}
                onChange={(e) => setFormVeterinarian(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            {/* Notes */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Notes / Reactions (optional)
              <input
                maxLength={500}
                placeholder="e.g. Subcutaneous injection, animal tolerated well"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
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
              {saving ? 'Saving...' : 'Save Vaccination'}
            </button>
          </div>
        </form>
      )}

      {/* Vaccination Cards List */}
      {filteredVaccinations.length > 0 ? (
        <div className="grid gap-3.5">
          {filteredVaccinations.map((v) => {
            const animalName = v.animal?.name || 'Animal'
            const speciesKey = (v.animal?.species || 'OTHER') as Species

            const dateAdminFormatted = new Intl.DateTimeFormat('en-NG', {
              dateStyle: 'medium',
              timeZone: 'Africa/Lagos',
            }).format(new Date(v.dateAdministered))

            const nextDueFormatted = v.nextDueDate
              ? new Intl.DateTimeFormat('en-NG', {
                  dateStyle: 'medium',
                  timeZone: 'Africa/Lagos',
                }).format(new Date(v.nextDueDate))
              : null

            const dueTime = v.nextDueDate ? new Date(v.nextDueDate).getTime() : null
            const isOverdue = dueTime !== null && dueTime < nowTime
            const isDueSoon =
              dueTime !== null && dueTime >= nowTime && dueTime <= nowTime + thirtyDaysMs

            return (
              <article
                key={v.id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-xl border border-border/50 shrink-0"
                      style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                    >
                      {SPECIES_ICONS[speciesKey] || '🐾'}
                    </span>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-text text-sm sm:text-base">{v.vaccineName}</h4>
                        {v.template?.isCore && (
                          <span className="rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                            Core
                          </span>
                        )}
                        {v.batchNumber && (
                          <span className="rounded-md bg-surface-raised border border-border px-1.5 py-0.5 font-mono text-[10px] text-text-sub">
                            Lot: {v.batchNumber}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-text-sub mt-0.5">
                        For <strong className="text-text">{animalName}</strong>
                        {v.animal?.group ? ` (${v.animal.group.name})` : ''} · Administered on{' '}
                        {dateAdminFormatted}
                        {v.veterinarianName ? ` by ${v.veterinarianName}` : ''}
                      </p>

                      {v.notes && <p className="text-xs text-text-sub mt-1">{v.notes}</p>}
                    </div>
                  </div>

                  {/* Due Date & Cost Badge */}
                  <div className="flex flex-col items-end gap-1.5">
                    {v.costNaira !== null && v.costNaira !== undefined && (
                      <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
                        ₦{v.costNaira.toLocaleString()}
                      </span>
                    )}

                    {nextDueFormatted ? (
                      <div
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold ${
                          isOverdue
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : isDueSoon
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {isOverdue ? (
                          <AlertTriangle size={13} />
                        ) : isDueSoon ? (
                          <Clock size={13} />
                        ) : (
                          <ShieldCheck size={13} />
                        )}
                        <span>
                          {isOverdue ? 'Overdue: ' : isDueSoon ? 'Due Soon: ' : 'Next Due: '}
                          {nextDueFormatted}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-text-sub">
                        No booster scheduled
                      </span>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <Syringe size={28} className="mx-auto text-primary/60" />
          <h4 className="mt-2 text-sm font-bold text-text">No vaccination records found</h4>
          <p className="mt-1 text-xs text-text-sub">
            Keep track of immunizations and automated booster schedules for your animals.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            <Plus size={14} /> Log First Vaccination
          </button>
        </div>
      )}

      {/* Vet Card Scanner AI Modal */}
      <VetCardScannerModal
        isOpen={showScannerModal}
        onClose={() => setShowScannerModal(false)}
        animals={animals}
        currentAnimalId={filterAnimalId !== 'ALL' ? filterAnimalId : formAnimalId}
        templates={templates}
        onVaccinationsAdded={(newRecords) => {
          setVaccinations((prev) => [...newRecords, ...prev])
        }}
      />
    </div>
  )
}
