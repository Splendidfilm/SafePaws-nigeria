'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, Plus, Syringe } from 'lucide-react'

type AnimalOption = { id: string; name: string }
type Vaccination = {
  id: string
  vaccineName: string
  dateAdministered: string
  nextDueDate: string | null
  veterinarianName: string | null
  notes: string | null
  animal?: { id: string; name: string }
  pet?: { id: string; name: string }
}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const initialForm = { animalId: '', vaccineName: '', dateAdministered: today, nextDueDate: '', veterinarianName: '', notes: '' }
const inputClass = 'h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary'
const dateLabel = (value: string | null) => value ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(new Date(value)) : 'Not scheduled'

export default function VaccinationRecords({ pets }: { pets: AnimalOption[] }) {
  const [records, setRecords] = useState<Vaccination[]>([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    try {
      const response = await fetch('/api/health/vaccinations')
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not load vaccination records.')
      setRecords(data.vaccinations)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load vaccination records.')
    } finally { setLoading(false) }
  }

  useEffect(() => {
    let cancelled = false
    fetch('/api/health/vaccinations')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not load vaccination records.')
        if (!cancelled) setRecords(data.vaccinations)
      })
      .catch((cause) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not load vaccination records.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const selectedId = form.animalId || pets[0]?.id
      const response = await fetch('/api/health/vaccinations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, animalId: selectedId, petId: selectedId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save the vaccination record.')
      setRecords((current) => [data.vaccination, ...current])
      setForm({ ...initialForm, animalId: pets[0]?.id ?? '', dateAdministered: today })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save the vaccination record.')
    } finally { setSaving(false) }
  }

  if (!pets.length) return null
  return <section className="space-y-4">
    <div>
      <h2 className="text-xl font-bold text-text">Vaccination records</h2>
      <p className="mt-1 text-sm text-text-sub">Keep vaccine administration dates and upcoming due dates recorded for your animals.</p>
    </div>
    {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"><AlertCircle size={16} />{error}<button type="button" onClick={() => void load()} className="ml-auto font-bold underline">Retry</button></div>}
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2 shadow-sm">
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Animal
        <select required className={inputClass} value={form.animalId || pets[0]?.id || ''} onChange={(event) => setForm({ ...form, animalId: event.target.value })}>
          <option value="" disabled>Select an animal</option>
          {pets.map((pet) => <option key={pet.id} value={pet.id}>{pet.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Vaccine name
        <input required maxLength={100} className={inputClass} value={form.vaccineName} onChange={(event) => setForm({ ...form, vaccineName: event.target.value })} placeholder="e.g. Rabies, Newcastle Disease, PPR" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Date administered
        <input required type="date" max={today} className={inputClass} value={form.dateAdministered} onChange={(event) => setForm({ ...form, dateAdministered: event.target.value })} />
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Next due date (optional)
        <input type="date" className={inputClass} value={form.nextDueDate} onChange={(event) => setForm({ ...form, nextDueDate: event.target.value })} />
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Veterinarian / Administered by (optional)
        <input maxLength={100} className={inputClass} value={form.veterinarianName} onChange={(event) => setForm({ ...form, veterinarianName: event.target.value })} placeholder="e.g. Dr. Usman" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">
        Notes (optional)
        <input maxLength={1000} className={inputClass} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="e.g. Batch #204, booster given" />
      </label>
      <div className="sm:col-span-2">
        <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60 transition hover:bg-primary-hover shadow-sm">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          {saving ? 'Saving...' : 'Add vaccination record'}
        </button>
      </div>
    </form>
    {loading ? (
      <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-4 text-sm text-text-sub">
        <Loader2 size={16} className="animate-spin" />Loading records...
      </div>
    ) : records.length ? (
      <div className="space-y-3">
        {records.map((record) => {
          const name = record.animal?.name || record.pet?.name || 'Animal'
          return (
            <article key={record.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Syringe size={18} /></span>
                <div>
                  <h3 className="font-bold text-text">{record.vaccineName} · {name}</h3>
                  <p className="mt-1 text-sm text-text-sub">Given {dateLabel(record.dateAdministered)}{record.veterinarianName ? ` by ${record.veterinarianName}` : ''}</p>
                  {record.notes && <p className="mt-1 text-xs text-text-sub">{record.notes}</p>}
                </div>
              </div>
              <p className="text-sm text-text-sub">Next due: <strong className="text-text">{dateLabel(record.nextDueDate)}</strong></p>
            </article>
          )
        })}
      </div>
    ) : (
      <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-text-sub">No vaccination records added yet.</p>
    )}
  </section>
}
