'use client'
import { useState } from 'react'
import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Plus,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { cacheAnimals, enqueueSync } from '@/lib/offline/db'
import { notifySyncStateChange } from '@/lib/offline/syncEngine'
import { BookingData, PetOption, Species } from './types'

interface Step2Props {
  data: BookingData
  onChange: (patch: Partial<BookingData>) => void
  onNext: () => void
  onBack: () => void
  pets: PetOption[]
  petsLoading: boolean
  petsError: string
  onAnimalAdded?: (animal: PetOption) => void
}

const textareaBase: React.CSSProperties = {
  background: 'var(--color-bg)',
  border: '1px solid var(--color-border)',
  color: 'var(--color-text)',
  resize: 'vertical',
}
function focusEl(e: React.FocusEvent<HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'var(--color-primary)'
  e.currentTarget.style.boxShadow = '0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent)'
  e.currentTarget.style.outline = 'none'
}
function blurEl(e: React.FocusEvent<HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'var(--color-border)'
  e.currentTarget.style.boxShadow = 'none'
}

export const SPECIES_ICONS: Record<Species, string> = {
  DOG: '🐕',
  CAT: '🐈',
  BIRD: '🦜',
  RABBIT: '🐇',
  GOAT: '🐐',
  SHEEP: '🐑',
  CATTLE: '🐂',
  PIG: '🐖',
  POULTRY: '🐓',
  HORSE: '🐎',
  FISH: '🐟',
  OTHER: '🐾',
}

export const SPECIES_COLORS: Record<Species, string> = {
  DOG: '#fef3c7',
  CAT: '#e0f2fe',
  BIRD: '#dcfce7',
  RABBIT: '#fce7f3',
  GOAT: '#fed7aa',
  SHEEP: '#e0e7ff',
  CATTLE: '#fef08a',
  PIG: '#fbcfe8',
  POULTRY: '#bbf7d0',
  HORSE: '#fde68a',
  FISH: '#bae6fd',
  OTHER: '#e2e8f0',
}

export const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: 'DOG', label: 'Dog' },
  { value: 'CAT', label: 'Cat' },
  { value: 'BIRD', label: 'Bird' },
  { value: 'RABBIT', label: 'Rabbit' },
  { value: 'GOAT', label: 'Goat' },
  { value: 'SHEEP', label: 'Sheep' },
  { value: 'CATTLE', label: 'Cattle / Cow' },
  { value: 'PIG', label: 'Pig' },
  { value: 'POULTRY', label: 'Poultry / Chicken' },
  { value: 'HORSE', label: 'Horse' },
  { value: 'FISH', label: 'Fish' },
  { value: 'OTHER', label: 'Other' },
]

export function Step2Pet({
  data,
  onChange,
  onNext,
  onBack,
  pets,
  petsLoading,
  petsError,
  onAnimalAdded,
}: Step2Props) {
  const selectedId = data.animalId || data.petId
  const isValid = selectedId !== ''

  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickName, setQuickName] = useState('')
  const [quickSpecies, setQuickSpecies] = useState<Species>('DOG')
  const [quickBreed, setQuickBreed] = useState('')
  const [quickWeight, setQuickWeight] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [quickError, setQuickError] = useState('')

  const hasFarmSpecies = pets.some((p) =>
    ['GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH'].includes(p.species || (p.type as Species))
  )
  const nounSingular = hasFarmSpecies ? 'animal' : 'pet'
  const nounPlural = hasFarmSpecies ? 'animals' : 'pets'

  function selectAnimal(id: string) {
    onChange({ animalId: id, petId: id })
  }

  async function handleQuickAddSubmit() {
    const trimmedName = quickName.trim()
    if (!trimmedName) {
      setQuickError('Please enter a name, tag or call sign.')
      return
    }

    setIsSaving(true)
    setQuickError('')

    const payload = {
      name: trimmedName,
      species: quickSpecies,
      breed: quickBreed.trim() || undefined,
      weightKg: quickWeight ? Number(quickWeight) : undefined,
    }

    try {
      const res = await fetch('/api/animals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const resData = await res.json()
      if (!res.ok) throw new Error(resData.message || 'Could not save animal profile.')

      const created: PetOption = resData.animal || resData.pet
      if (onAnimalAdded) {
        onAnimalAdded(created)
      }
      selectAnimal(created.id)
      void cacheAnimals([created, ...pets])
      setQuickAddOpen(false)
      setQuickName('')
      setQuickBreed('')
      setQuickWeight('')
    } catch (err) {
      // Offline fallback: store in IndexedDB and enqueue mutation
      try {
        const tempId = `offline_${Date.now()}`
        const optimisticAnimal: PetOption = {
          id: tempId,
          name: payload.name,
          species: payload.species,
          breed: payload.breed || null,
          weightKg: payload.weightKg ?? null,
          dateOfBirth: null,
          earTagNumber: null,
          photoUrl: null,
        }

        await enqueueSync({
          endpoint: '/api/animals',
          method: 'POST',
          body: payload,
          description: `Add animal ${payload.name}`,
        })

        const updated = [optimisticAnimal, ...pets]
        void cacheAnimals(updated)
        notifySyncStateChange()

        if (onAnimalAdded) {
          onAnimalAdded(optimisticAnimal)
        }
        selectAnimal(optimisticAnimal.id)
        setQuickAddOpen(false)
        setQuickName('')
        setQuickBreed('')
        setQuickWeight('')
        return
      } catch {
        // Fall through to error
      }
      setQuickError(err instanceof Error ? err.message : 'Could not save animal profile.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div>
        <h1
          className="text-3xl lg:text-4xl font-black leading-tight tracking-tight mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          Which {nounSingular} are we transporting?
        </h1>
        <p style={{ color: 'var(--color-text-sub)' }}>
          Select the {nounSingular} for this journey and let us know any special needs.
        </p>
      </div>

      {/* Selector */}
      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <p className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text-muted)' }}>
          YOUR {nounPlural.toUpperCase()}
        </p>

        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          {pets.map((pet) => {
            const speciesKey = (pet.species || pet.type || 'OTHER') as Species
            const selected = selectedId === pet.id
            const identifier = pet.earTagNumber ? `Tag: ${pet.earTagNumber}` : pet.breed || speciesKey.toLowerCase()
            return (
              <button
                key={pet.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectAnimal(pet.id)}
                className="flex items-center gap-3 p-4 rounded-xl text-left transition-all w-full"
                style={{
                  background: selected
                    ? 'color-mix(in srgb, var(--color-primary) 8%, var(--color-surface))'
                    : 'var(--color-surface-raised)',
                  border: selected
                    ? '2px solid var(--color-primary)'
                    : '2px solid transparent',
                }}
              >
                {pet.photoUrl ? (
                  <img
                    src={pet.photoUrl}
                    alt={pet.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-border"
                  />
                ) : (
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0"
                    style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
                  >
                    {SPECIES_ICONS[speciesKey] || '🐾'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>
                    {pet.name}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-sub)' }}>
                    {[identifier, pet.weightKg ? `${pet.weightKg} kg` : null].filter(Boolean).join(' · ')}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: 'var(--color-success)' }}
                    />
                    <span className="text-[10px] font-medium" style={{ color: 'var(--color-success)' }}>
                      Saved profile
                    </span>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  style={{ color: selected ? 'var(--color-primary)' : 'var(--color-border-strong)', flexShrink: 0 }}
                />
              </button>
            )
          })}

          {petsLoading && (
            <p className="text-sm text-text-sub" role="status">Loading {nounPlural}...</p>
          )}
          {!petsLoading && pets.length === 0 && (
            <p className="text-sm text-text-sub">Add a profile before continuing with your booking.</p>
          )}
          {petsError && <p role="alert" className="text-sm text-error">{petsError}</p>}

          {/* Quick Add Animal Button */}
          <button
            type="button"
            onClick={() => {
              setQuickError('')
              setQuickAddOpen(true)
            }}
            className="flex min-h-[88px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-strong p-4 text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus size={16} />
            <span className="text-sm font-medium">Add New {nounSingular.charAt(0).toUpperCase() + nounSingular.slice(1)}</span>
          </button>
        </div>
      </div>

      {/* Special requirements */}
      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <p className="font-bold mb-5" style={{ color: 'var(--color-text)' }}>
          Special Requirements
        </p>

        <div className="flex flex-col gap-5">
          {/* Medication toggle */}
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--color-text)' }}>
                Medication needed during transport?
              </p>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                Add the medicine and timing so the SafePaws team can confirm care arrangements.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Medication needed during transport"
              aria-checked={data.needsMedication}
              onClick={() => onChange({ needsMedication: !data.needsMedication })}
              className="relative w-11 h-6 rounded-full shrink-0 transition-all duration-200 mt-0.5"
              style={{
                background: data.needsMedication ? 'var(--color-primary)' : 'var(--color-surface-raised)',
                border: '2px solid var(--color-border)',
              }}
            >
              <span
                className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
                style={{ transform: data.needsMedication ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </button>
          </div>

          {data.needsMedication && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="medication-details" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                Medication Details
              </label>
              <textarea
                id="medication-details"
                rows={2}
                placeholder="e.g. Antibiotic 5mg at 8AM and 8PM, store in cool bag"
                value={data.medicationDetails}
                onChange={(e) => onChange({ medicationDetails: e.target.value })}
                className="w-full rounded-xl px-4 py-3 text-sm transition-all"
                style={textareaBase}
                onFocus={focusEl}
                onBlur={blurEl}
              />
            </div>
          )}

          {/* Dietary */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="dietary-requirements" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
              Dietary Requirements <span style={{ color: 'var(--color-text-muted)', fontWeight: 400, textTransform: 'none' }}>(optional)</span>
            </label>
            <textarea
              id="dietary-requirements"
              rows={2}
              placeholder="Any food allergies or feeding instructions for the journey"
              value={data.dietaryRequirements}
              onChange={(e) => onChange({ dietaryRequirements: e.target.value })}
              className="w-full rounded-xl px-4 py-3 text-sm transition-all"
              style={textareaBase}
              onFocus={focusEl}
              onBlur={blurEl}
            />
          </div>

          {/* Behavioural */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="behavioural-notes" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
              Behavioural Notes <span style={{ color: 'var(--color-text-muted)', fontWeight: 400, textTransform: 'none' }}>(optional)</span>
            </label>
            <textarea
              id="behavioural-notes"
              rows={2}
              placeholder="e.g. anxious around loud noises, needs reassurance, docile with other animals"
              value={data.behaviouralNotes}
              onChange={(e) => onChange({ behaviouralNotes: e.target.value })}
              className="w-full rounded-xl px-4 py-3 text-sm transition-all"
              style={textareaBase}
              onFocus={focusEl}
              onBlur={blurEl}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div
        className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 mt-2 pt-6"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: 'var(--color-text-sub)' }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text-sub)')}
        >
          <ArrowLeft size={15} />
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
          className="flex items-center gap-2 px-6 h-12 rounded-xl font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-foreground)',
            boxShadow: isValid ? '0 4px 20px color-mix(in srgb, var(--color-primary) 30%, transparent)' : 'none',
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled)
              (e.currentTarget as HTMLElement).style.background = 'var(--color-primary-hover)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--color-primary)'
          }}
        >
          Continue to review
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Quick Add Animal Modal */}
      <Modal
        open={quickAddOpen}
        onOpenChange={(open) => {
          if (!isSaving) {
            setQuickAddOpen(open)
            if (!open) setQuickError('')
          }
        }}
        title={`Quick Add ${nounSingular === 'animal' ? 'Animal' : 'Pet'}`}
        description="Add a profile to continue your booking. You can complete full care records later."
        size="md"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setQuickAddOpen(false)}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-text-sub transition hover:bg-surface-raised disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleQuickAddSubmit()}
              disabled={isSaving || !quickName.trim()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {isSaving ? 'Saving...' : 'Save & Select'}
            </button>
          </div>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void handleQuickAddSubmit()
          }}
          className="space-y-4"
        >
          {quickError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-3.5 py-2.5 text-xs text-error">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{quickError}</span>
            </div>
          )}

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
            Name, Tag or Batch ID *
            <input
              type="text"
              required
              maxLength={80}
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="e.g. Bella, Tag #24, Flock B"
              className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
            Species *
            <select
              value={quickSpecies}
              onChange={(e) => setQuickSpecies(e.target.value as Species)}
              className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
            >
              {SPECIES_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
              Breed / Variety (optional)
              <input
                type="text"
                maxLength={100}
                value={quickBreed}
                onChange={(e) => setQuickBreed(e.target.value)}
                placeholder="e.g. Boer goat, German Shepherd"
                className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
              Weight in kg (optional)
              <input
                type="number"
                min="0.1"
                max="10000"
                step="0.1"
                value={quickWeight}
                onChange={(e) => setQuickWeight(e.target.value)}
                placeholder="e.g. 15.5"
                className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  )
}
