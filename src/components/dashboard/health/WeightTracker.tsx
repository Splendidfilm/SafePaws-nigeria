'use client'

import { useState } from 'react'
import { Plus, Scale, Trash2, TrendingUp, TrendingDown, Minus, Calendar, Loader2 } from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'

export interface WeightRecord {
  id: string
  animalId: string
  weightKg: number
  recordedAt: string
  notes?: string | null
}

export interface AnimalWithWeights {
  id: string
  name: string
  species: Species | string
  breed?: string | null
  weightKg?: number | null
  weightLogs?: WeightRecord[]
}

interface WeightTrackerProps {
  animals: AnimalWithWeights[]
  onWeightUpdated?: (animalId: string, newWeight: number) => void
}

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

export default function WeightTracker({ animals, onWeightUpdated }: WeightTrackerProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.id || '')
  const [weightLogsMap, setWeightLogsMap] = useState<Record<string, WeightRecord[]>>(() => {
    const map: Record<string, WeightRecord[]> = {}
    animals.forEach((a) => {
      map[a.id] = (a.weightLogs || []).sort(
        (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
      )
    })
    return map
  })

  const [weightInput, setWeightInput] = useState('')
  const [dateInput, setDateInput] = useState(today)
  const [notesInput, setNotesInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const activeAnimal = animals.find((a) => a.id === selectedAnimalId) || animals[0]
  const logs = (activeAnimal ? weightLogsMap[activeAnimal.id] : []) || []

  // Metrics calculation
  const latestWeight = logs.length > 0 ? logs[logs.length - 1].weightKg : activeAnimal?.weightKg || null
  const initialWeight = logs.length > 0 ? logs[0].weightKg : null
  const weightChange = latestWeight !== null && initialWeight !== null && logs.length > 1
    ? Number((latestWeight - initialWeight).toFixed(2))
    : null

  async function handleAddWeight(e: React.FormEvent) {
    e.preventDefault()
    if (!activeAnimal) return
    const num = parseFloat(weightInput)
    if (isNaN(num) || num <= 0 || num > 2000) {
      setError('Enter a valid weight in kg (0.01 to 2000)')
      return
    }

    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/health/weights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalId: activeAnimal.id,
          weightKg: num,
          recordedAt: dateInput,
          notes: notesInput.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to record weight.')

      const createdLog: WeightRecord = data.weightLog
      setWeightLogsMap((prev) => {
        const existing = prev[activeAnimal.id] || []
        const updated = [...existing, createdLog].sort(
          (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
        )
        return { ...prev, [activeAnimal.id]: updated }
      })

      if (onWeightUpdated) {
        onWeightUpdated(activeAnimal.id, num)
      }

      setWeightInput('')
      setNotesInput('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error recording weight')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteWeight(logId: string) {
    if (!activeAnimal || !confirm('Delete this weight entry?')) return
    setDeletingId(logId)
    try {
      const res = await fetch(`/api/health/weights/${logId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete log')

      setWeightLogsMap((prev) => {
        const remaining = (prev[activeAnimal.id] || []).filter((l) => l.id !== logId)
        if (onWeightUpdated) {
          const newCurrent = remaining.length > 0 ? remaining[remaining.length - 1].weightKg : 0
          onWeightUpdated(activeAnimal.id, newCurrent)
        }
        return { ...prev, [activeAnimal.id]: remaining }
      })
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete')
    } finally {
      setDeletingId(null)
    }
  }

  if (!animals.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-text-sub">
        No animals found. Add an animal profile first to begin logging weight.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Animal Picker Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {animals.map((animal) => {
          const isSelected = animal.id === activeAnimal?.id
          const speciesKey = (animal.species || 'OTHER') as Species
          return (
            <button
              key={animal.id}
              onClick={() => {
                setSelectedAnimalId(animal.id)
                setError('')
              }}
              type="button"
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-primary text-white shadow-sm ring-2 ring-primary/30'
                  : 'bg-surface text-text hover:bg-surface-raised border border-border'
              }`}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-md text-xs"
                style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
              >
                {SPECIES_ICONS[speciesKey] || '🐾'}
              </span>
              <span>{animal.name}</span>
              {animal.weightKg && (
                <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-text-sub'}`}>
                  ({animal.weightKg} kg)
                </span>
              )}
            </button>
          )
        })}
      </div>

      {activeAnimal && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Visual / Chart Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h3 className="text-base font-bold text-text">
                    {activeAnimal.name}’s Weight Progression
                  </h3>
                  <p className="text-xs text-text-sub">
                    {logs.length} weigh-in{logs.length === 1 ? '' : 's'} recorded
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-text-sub uppercase tracking-wider block">
                      Current Weight
                    </span>
                    <span className="text-xl font-black text-text">
                      {latestWeight !== null ? `${latestWeight} kg` : '—'}
                    </span>
                  </div>

                  {weightChange !== null && (
                    <div className="text-right">
                      <span className="text-[10px] font-semibold text-text-sub uppercase tracking-wider block">
                        Net Change
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-sm font-bold ${
                          weightChange > 0
                            ? 'text-emerald-600'
                            : weightChange < 0
                              ? 'text-amber-600'
                              : 'text-text-sub'
                        }`}
                      >
                        {weightChange > 0 ? (
                          <TrendingUp size={14} />
                        ) : weightChange < 0 ? (
                          <TrendingDown size={14} />
                        ) : (
                          <Minus size={14} />
                        )}
                        {weightChange > 0 ? `+${weightChange}` : weightChange} kg
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* SVG Line Graph */}
              <div className="mt-6 pt-2">
                {logs.length >= 2 ? (
                  <WeightChart logs={logs} />
                ) : logs.length === 1 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Scale size={32} className="text-primary/60 mb-2" />
                    <p className="text-sm font-bold text-text">
                      First record logged: {logs[0].weightKg} kg
                    </p>
                    <p className="text-xs text-text-sub mt-1">
                      Log at least two weigh-ins to see a growth trend curve.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Scale size={32} className="text-text-sub/50 mb-2" />
                    <p className="text-sm font-semibold text-text">No weight records logged yet</p>
                    <p className="text-xs text-text-sub mt-1">
                      Use the quick log form to track growth and nutrition progress.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Weigh-in History Table */}
            {logs.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                <h4 className="text-sm font-bold text-text mb-3">Recorded History</h4>
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {[...logs].reverse().map((log) => {
                    const dateFormatted = new Intl.DateTimeFormat('en-NG', {
                      dateStyle: 'medium',
                      timeZone: 'Africa/Lagos',
                    }).format(new Date(log.recordedAt))

                    return (
                      <div
                        key={log.id}
                        className="flex items-center justify-between p-3.5 hover:bg-surface-raised transition-colors text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">
                            <Scale size={14} />
                          </span>
                          <div>
                            <span className="font-bold text-text text-sm">
                              {log.weightKg} kg
                            </span>
                            <div className="flex items-center gap-2 text-text-sub text-[11px] mt-0.5">
                              <Calendar size={12} />
                              <span>{dateFormatted}</span>
                              {log.notes && <span>· {log.notes}</span>}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteWeight(log.id)}
                          disabled={deletingId === log.id}
                          className="rounded-lg p-2 text-text-sub hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete entry"
                        >
                          {deletingId === log.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Log Form */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm h-fit">
            <h3 className="text-sm font-bold text-text flex items-center gap-2">
              <Plus size={16} className="text-primary" />
              Log Weigh-In for {activeAnimal.name}
            </h3>
            <p className="mt-1 text-xs text-text-sub">
              Monitor steady growth, breeding conditioning, or feed conversion efficiency.
            </p>

            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleAddWeight} className="mt-4 space-y-3.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Weight in Kilograms (kg) *
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="2000"
                  required
                  placeholder="e.g. 14.5"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-sm font-semibold text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Date Measured *
                <input
                  type="date"
                  max={today}
                  required
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">
                Notes / Context (optional)
                <input
                  type="text"
                  maxLength={200}
                  placeholder="e.g. 8-week weaning, post-deworming"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary"
                />
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary-hover disabled:opacity-60 transition"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Scale size={14} />}
                {saving ? 'Saving...' : 'Record Weight'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function WeightChart({ logs }: { logs: WeightRecord[] }) {
  const width = 600
  const height = 220
  const paddingX = 45
  const paddingY = 30

  const weights = logs.map((l) => l.weightKg)
  const minW = Math.max(0, Math.floor(Math.min(...weights) * 0.9))
  const maxW = Math.ceil(Math.max(...weights) * 1.1) || 10
  const rangeW = maxW - minW || 1

  const points = logs.map((log, i) => {
    const x = paddingX + (i / (logs.length - 1)) * (width - paddingX * 2)
    const y = height - paddingY - ((log.weightKg - minW) / rangeW) * (height - paddingY * 2)
    return { x, y, log }
  })

  const pathD = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, '')
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[340px]"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary, #174C3C)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-primary, #174C3C)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const val = (minW + ratio * rangeW).toFixed(1)
          const y = height - paddingY - ratio * (height - paddingY * 2)
          return (
            <g key={ratio}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="var(--color-border, #e2e8f0)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={paddingX - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--color-text-sub, #64748b)"
                fontWeight="600"
              >
                {val}kg
              </text>
            </g>
          )
        })}

        {/* Gradient Fill under curve */}
        <path d={areaD} fill="url(#weightGrad)" />

        {/* The line itself */}
        <path
          d={pathD}
          fill="none"
          stroke="var(--color-primary, #174C3C)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((p, i) => (
          <g key={i} className="group cursor-pointer">
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#ffffff"
              stroke="var(--color-primary, #174C3C)"
              strokeWidth="2.5"
            />
            {/* Tooltip on hover / text label */}
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="var(--color-text, #0f172a)"
            >
              {p.log.weightKg}kg
            </text>
            <text
              x={p.x}
              y={height - paddingY + 16}
              textAnchor="middle"
              fontSize="9"
              fill="var(--color-text-sub, #64748b)"
            >
              {new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric' }).format(
                new Date(p.log.recordedAt)
              )}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
