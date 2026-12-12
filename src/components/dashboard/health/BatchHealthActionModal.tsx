'use client'

import { useState } from 'react'
import {
  Users,
  Syringe,
  Stethoscope,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { VaccinationTemplate } from './VaccinationManager'

interface GroupOption {
  id: string
  name: string
  description?: string | null
  _count?: { animals: number }
  animals?: { id: string; name: string; species: string }[]
}

interface BatchHealthActionModalProps {
  isOpen: boolean
  onClose: () => void
  groups: GroupOption[]
  animals: { id: string; name: string; species: string; groupId?: string | null }[]
  templates: VaccinationTemplate[]
  onSuccess: () => void
}

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

export default function BatchHealthActionModal({
  isOpen,
  onClose,
  groups,
  animals,
  templates,
  onSuccess,
}: BatchHealthActionModalProps) {
  const [action, setAction] = useState<'VACCINATION' | 'TREATMENT'>('VACCINATION')
  const [targetType, setTargetType] = useState<'GROUP' | 'INDIVIDUALS'>('GROUP')
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '')
  const [selectedAnimalIds, setSelectedAnimalIds] = useState<string[]>([])

  // Shared Form Fields
  const [date, setDate] = useState(today)
  const [totalCostNaira, setTotalCostNaira] = useState('')
  const [adminBy, setAdminBy] = useState('')
  const [notes, setNotes] = useState('')

  // Vaccination Specific
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [vaccineName, setVaccineName] = useState('')
  const [batchNumber, setBatchNumber] = useState('')
  const [nextDueDate, setNextDueDate] = useState('')

  // Treatment Specific
  const [treatmentType, setTreatmentType] = useState<'DEWORMING' | 'ILLNESS' | 'CHECKUP' | 'OTHER'>('DEWORMING')
  const [treatmentTitle, setTreatmentTitle] = useState('Flock Deworming (Anthelmintic)')
  const [medicationGiven, setMedicationGiven] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  if (!isOpen) return null

  // Calculate target animal count
  const targetGroup = groups.find((g) => g.id === selectedGroupId)
  const countInGroup = targetGroup?.animals?.length ?? targetGroup?._count?.animals ?? 0
  const totalTargetCount = targetType === 'GROUP' ? countInGroup : selectedAnimalIds.length

  const costNum = parseFloat(totalCostNaira)
  const perHeadCost = !isNaN(costNum) && totalTargetCount > 0 ? Math.round(costNum / totalTargetCount) : null

  function handleGroupChange(groupId: string) {
    setSelectedGroupId(groupId)
    setSelectedTemplateId('')
  }

  function handleTemplateSelect(templateId: string) {
    setSelectedTemplateId(templateId)
    if (!templateId) return
    const tmpl = templates.find((t) => t.id === templateId)
    if (!tmpl) return
    setVaccineName(tmpl.vaccineName)

    if (tmpl.intervalMonths && date) {
      const d = new Date(date)
      d.setMonth(d.getMonth() + tmpl.intervalMonths)
      setNextDueDate(d.toISOString().split('T')[0])
    }
  }

  function toggleAnimalSelection(id: string) {
    setSelectedAnimalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (targetType === 'GROUP' && !selectedGroupId) {
      setError('Select a group or flock.')
      return
    }
    if (targetType === 'INDIVIDUALS' && selectedAnimalIds.length === 0) {
      setError('Select at least one animal.')
      return
    }
    if (totalTargetCount === 0) {
      setError('The selected group has 0 active animals.')
      return
    }

    setSaving(true)
    setError('')
    setSuccessMessage('')

    try {
      const payload: Record<string, unknown> = {
        action,
        groupId: targetType === 'GROUP' ? selectedGroupId : undefined,
        animalIds: targetType === 'INDIVIDUALS' ? selectedAnimalIds : undefined,
        costNaira: totalCostNaira ? parseInt(totalCostNaira, 10) : undefined,
      }

      if (action === 'VACCINATION') {
        if (!vaccineName.trim()) throw new Error('Enter a vaccine name.')
        payload.vaccineName = vaccineName.trim()
        payload.templateId = selectedTemplateId || undefined
        payload.batchNumber = batchNumber.trim() || undefined
        payload.dateAdministered = date
        payload.nextDueDate = nextDueDate || undefined
        payload.veterinarianName = adminBy.trim() || undefined
        payload.notes = notes.trim() || undefined
      } else {
        if (!treatmentTitle.trim()) throw new Error('Enter a treatment title.')
        payload.type = treatmentType
        payload.title = treatmentTitle.trim()
        payload.treatmentGiven = medicationGiven.trim() || undefined
        payload.datePerformed = date
        payload.followUpDate = followUpDate || undefined
        payload.veterinarianName = adminBy.trim() || undefined
        payload.followUpNotes = notes.trim() || undefined
      }

      const res = await fetch('/api/health/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Batch action failed.')

      setSuccessMessage(data.message || `Successfully applied to ${totalTargetCount} animals!`)
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch operation error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-surface p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h3 className="text-lg font-bold text-text flex items-center gap-2">
              <Users size={20} className="text-primary" />
              Group / Flock Batch Health Action
            </h3>
            <p className="text-xs text-text-sub mt-0.5">
              Administer vaccines or deworming treatments to an entire pen or herd in one action.
            </p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="rounded-xl p-2 text-text-sub hover:bg-surface-raised transition"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800 flex items-center gap-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Action Type Toggle */}
          <div>
            <label className="text-xs font-bold text-text-sub block mb-1.5 uppercase tracking-wider">
              Health Action Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAction('VACCINATION')}
                className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                  action === 'VACCINATION'
                    ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20'
                    : 'border-border bg-bg text-text hover:bg-surface-raised'
                }`}
              >
                <Syringe size={16} /> Batch Vaccination
              </button>

              <button
                type="button"
                onClick={() => setAction('TREATMENT')}
                className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                  action === 'TREATMENT'
                    ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20'
                    : 'border-border bg-bg text-text hover:bg-surface-raised'
                }`}
              >
                <Stethoscope size={16} /> Mass Deworming / Treatment
              </button>
            </div>
          </div>

          {/* Target Selection */}
          <div className="rounded-2xl border border-border bg-bg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-text">Target Animals</label>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setTargetType('GROUP')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                    targetType === 'GROUP'
                      ? 'bg-primary text-white'
                      : 'text-text-sub hover:bg-surface-raised'
                  }`}
                >
                  By Group / Pen
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType('INDIVIDUALS')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                    targetType === 'INDIVIDUALS'
                      ? 'bg-primary text-white'
                      : 'text-text-sub hover:bg-surface-raised'
                  }`}
                >
                  Select Animals
                </button>
              </div>
            </div>

            {targetType === 'GROUP' ? (
              <div>
                <select
                  value={selectedGroupId}
                  onChange={(e) => handleGroupChange(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text outline-none focus:border-primary"
                >
                  {groups.length === 0 && <option value="">No animal groups created</option>}
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.animals?.length ?? g._count?.animals ?? 0} animals)
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-text-sub">
                  Will apply to all {countInGroup} active animal{countInGroup === 1 ? '' : 's'} in this group.
                </p>
              </div>
            ) : (
              <div className="max-h-36 overflow-y-auto space-y-1.5 border border-border rounded-xl p-2 bg-surface">
                {animals.map((a) => {
                  const isChecked = selectedAnimalIds.includes(a.id)
                  return (
                    <label
                      key={a.id}
                      className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition ${
                        isChecked ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-bg text-text'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAnimalSelection(a.id)}
                          className="rounded text-primary focus:ring-primary"
                        />
                        <span>{a.name}</span>
                        <span className="text-[10px] text-text-sub capitalize">({a.species.toLowerCase()})</span>
                      </div>
                    </label>
                  )
                })}
              </div>
            )}
          </div>

          {/* Form Specifics */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            {action === 'VACCINATION' ? (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub sm:col-span-2">
                  <span className="flex items-center gap-1">
                    <Sparkles size={12} className="text-amber-500" />
                    Standard Protocol Template
                  </span>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleTemplateSelect(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  >
                    <option value="">Custom Vaccine Entry</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.species}] {t.vaccineName} {t.isCore ? '(Core)' : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Vaccine Name *
                  <input
                    required
                    maxLength={100}
                    placeholder="e.g. Newcastle Lasota, PPR, CBPP"
                    value={vaccineName}
                    onChange={(e) => setVaccineName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Batch / Vial Lot Number
                  <input
                    maxLength={50}
                    placeholder="e.g. NVRI-2026-X1"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Date Administered *
                  <input
                    type="date"
                    max={today}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Next Due Date (Booster)
                  <input
                    type="date"
                    value={nextDueDate}
                    onChange={(e) => setNextDueDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>
              </>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Category *
                  <select
                    value={treatmentType}
                    onChange={(e) => setTreatmentType(e.target.value as 'DEWORMING' | 'ILLNESS' | 'CHECKUP' | 'OTHER')}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  >
                    <option value="DEWORMING">Mass Deworming</option>
                    <option value="CHECKUP">Flock Health Check</option>
                    <option value="ILLNESS">Infection / Outbreak Control</option>
                    <option value="OTHER">Other Prophylaxis</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Treatment Title *
                  <input
                    required
                    maxLength={150}
                    value={treatmentTitle}
                    onChange={(e) => setTreatmentTitle(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub sm:col-span-2">
                  Medication & Dose Details
                  <input
                    placeholder="e.g. Levamisole 10% in drinking water, 5ml/liter"
                    value={medicationGiven}
                    onChange={(e) => setMedicationGiven(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Date Administered *
                  <input
                    type="date"
                    max={today}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                  Follow-up Date
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
                  />
                </label>
              </>
            )}

            {/* Shared Fields */}
            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Administered By / Veterinarian
              <input
                placeholder="e.g. Farm Manager or Dr. Bello"
                value={adminBy}
                onChange={(e) => setAdminBy(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
              Total Cost for Group in Naira (₦)
              <input
                type="number"
                min="0"
                placeholder="e.g. 15000"
                value={totalCostNaira}
                onChange={(e) => setTotalCostNaira(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-xs text-text outline-none focus:border-primary"
              />
              {perHeadCost !== null && (
                <span className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                  ≈ ₦{perHeadCost.toLocaleString()} per animal
                </span>
              )}
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text hover:bg-surface-raised transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || totalTargetCount === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Users size={14} />}
              {saving
                ? 'Processing...'
                : `Apply to ${totalTargetCount} Animal${totalTargetCount === 1 ? '' : 's'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
