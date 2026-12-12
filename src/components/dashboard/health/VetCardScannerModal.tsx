'use client'

import { useState, useRef } from 'react'
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  X,
  Calendar,
  Syringe,
  Building2,
  Tag,
  Trash2,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { VaccinationRecord, VaccinationTemplate } from './VaccinationManager'

interface VetCardScannerModalProps {
  isOpen: boolean
  onClose: () => void
  animals: { id: string; name: string; species: string; breed?: string | null }[]
  currentAnimalId?: string
  templates: VaccinationTemplate[]
  onVaccinationsAdded: (newRecords: VaccinationRecord[]) => void
}

interface EditableVaccineItem {
  id: string
  selected: boolean
  vaccineName: string
  templateId?: string | null
  dateAdministered: string
  nextDueDate: string
  batchNumber: string
  veterinarianName: string
  clinicName: string
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'
}

/**
 * Resizes and compresses an image file on the client using HTML5 Canvas.
 * Reduces 4MB-10MB mobile camera photos down to ~200KB for instant upload.
 */
async function compressImage(file: File, maxWidth = 1280, quality = 0.82): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        let width = img.width
        let height = img.height

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context not available'))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        const mimeType = 'image/jpeg'
        const dataUrl = canvas.toDataURL(mimeType, quality)
        const base64 = dataUrl.split(',')[1]
        resolve({ base64, mimeType })
      }
      img.onerror = (err) => reject(err)
    }
    reader.onerror = (err) => reject(err)
  })
}

export default function VetCardScannerModal({
  isOpen,
  onClose,
  animals,
  currentAnimalId,
  templates,
  onVaccinationsAdded,
}: VetCardScannerModalProps) {
  const [targetAnimalId, setTargetAnimalId] = useState(currentAnimalId || animals[0]?.id || '')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [rawNotes, setRawNotes] = useState<string | null>(null)
  const [extractedItems, setExtractedItems] = useState<EditableVaccineItem[]>([])

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  if (!isOpen) return null

  const selectedAnimal = animals.find((a) => a.id === targetAnimalId)
  const relevantTemplates = templates.filter(
    (t) => !selectedAnimal?.species || t.species.toUpperCase() === selectedAnimal.species.toUpperCase()
  )

  async function handleFileSelect(file: File) {
    setError('')
    setExtractedItems([])
    setRawNotes(null)

    // Preview
    const previewUrl = URL.createObjectURL(file)
    setImagePreview(previewUrl)

    setAnalyzing(true)
    try {
      // 1. Compress image client-side to minimize mobile data usage
      const { base64, mimeType } = await compressImage(file)

      // 2. Call the server route
      const res = await fetch('/api/ai/scan-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          animalId: targetAnimalId,
          species: selectedAnimal?.species,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Failed to scan vet card.')
      }

      if (data.cardData) {
        setRawNotes(data.cardData.rawNotes || null)
        const items: EditableVaccineItem[] = (data.cardData.vaccinations || []).map(
          (v: any, index: number) => ({
            id: `extracted-${index}-${Date.now()}`,
            selected: true,
            vaccineName: v.vaccineName || 'Vaccine',
            templateId: v.templateId || null,
            dateAdministered: v.dateAdministered || new Date().toISOString().split('T')[0],
            nextDueDate: v.nextDueDate || '',
            batchNumber: v.batchNumber || '',
            veterinarianName: v.veterinarianName || '',
            clinicName: v.clinicName || '',
            confidence: v.confidence || 'MEDIUM',
          })
        )
        setExtractedItems(items)

        if (items.length === 0) {
          setError('No clear vaccination records found in this photo. You can try snapping a closer, well-lit shot.')
        }
      }
    } catch (err: any) {
      console.error('Scan error:', err)
      setError(err.message || 'Error processing the image. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  function handleUpdateItem(id: string, updates: Partial<EditableVaccineItem>) {
    setExtractedItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const updated = { ...item, ...updates }

        // If template changed, auto-adjust next due date if empty
        if (updates.templateId !== undefined && updates.templateId) {
          const matchedTmpl = templates.find((t) => t.id === updates.templateId)
          if (matchedTmpl?.intervalMonths && updated.dateAdministered && !updated.nextDueDate) {
            const adminDate = new Date(updated.dateAdministered)
            if (!isNaN(adminDate.getTime())) {
              adminDate.setMonth(adminDate.getMonth() + matchedTmpl.intervalMonths)
              updated.nextDueDate = adminDate.toISOString().split('T')[0]
            }
          }
        }
        return updated
      })
    )
  }

  function handleAddItem() {
    const newItem: EditableVaccineItem = {
      id: `manual-${Date.now()}`,
      selected: true,
      vaccineName: '',
      templateId: null,
      dateAdministered: new Date().toISOString().split('T')[0],
      nextDueDate: '',
      batchNumber: '',
      veterinarianName: '',
      clinicName: '',
      confidence: 'HIGH',
    }
    setExtractedItems((prev) => [...prev, newItem])
  }

  function handleRemoveItem(id: string) {
    setExtractedItems((prev) => prev.filter((i) => i.id !== id))
  }

  async function handleSaveRecords() {
    const recordsToSave = extractedItems.filter((i) => i.selected && i.vaccineName.trim())
    if (recordsToSave.length === 0) {
      setError('Select at least one record to save.')
      return
    }

    if (!targetAnimalId) {
      setError('Please select an animal.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const addedVaccinations: VaccinationRecord[] = []

      for (const item of recordsToSave) {
        const payload = {
          animalId: targetAnimalId,
          templateId: item.templateId || undefined,
          vaccineName: item.vaccineName.trim(),
          batchNumber: item.batchNumber.trim() || undefined,
          dateAdministered: item.dateAdministered,
          nextDueDate: item.nextDueDate || undefined,
          veterinarianName: item.veterinarianName.trim() || undefined,
          notes: item.clinicName.trim() ? `Clinic: ${item.clinicName.trim()}` : undefined,
        }

        const res = await fetch('/api/health/vaccinations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to save ${item.vaccineName}`)
        }

        const resData = await res.json()
        if (resData.vaccination) {
          addedVaccinations.push(resData.vaccination)
        }
      }

      onVaccinationsAdded(addedVaccinations)
      onClose()
    } catch (err: any) {
      console.error('Save error:', err)
      setError(err.message || 'Error saving vaccination records.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-surface">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-text flex items-center gap-2">
                Scan Vet Card / Receipt
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  Powered by Gemini 3.8
                </span>
              </h2>
              <p className="text-xs text-text-sub">
                Snap or upload handwritten vet records to auto-extract vaccinations.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-sub hover:bg-bg hover:text-text transition"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Top Options Bar: Select Target Animal */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-bg p-3.5">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-text-sub">Target Animal:</label>
              <select
                value={targetAnimalId}
                onChange={(e) => setTargetAnimalId(e.target.value)}
                disabled={analyzing || saving}
                className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-text outline-none focus:border-primary"
              >
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFileSelect(file)
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={analyzing || saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-hover transition shadow-sm disabled:opacity-50"
              >
                {imagePreview ? <RefreshCw size={13} /> : <Camera size={13} />}
                {imagePreview ? 'Retake / Change Photo' : 'Snap Photo / Upload'}
              </button>
            </div>
          </div>

          {/* Initial Upload State (Before Photo) */}
          {!imagePreview && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border p-10 text-center hover:border-primary/50 hover:bg-primary/5 cursor-pointer transition"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                <Camera size={26} />
              </div>
              <h3 className="text-sm font-bold text-text">Snap or Upload Vet Card</h3>
              <p className="text-xs text-text-sub max-w-sm mt-1">
                Works with handwritten clinic booklets, vaccination yellow cards, deworming receipts, and veterinarian stamps.
              </p>
              <span className="mt-4 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-bold text-primary shadow-sm">
                Choose Photo from Device
              </span>
            </div>
          )}

          {/* Loading / Analyzing State */}
          {analyzing && (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
              <Loader2 size={36} className="animate-spin text-primary" />
              <div>
                <p className="text-sm font-bold text-text">Analyzing Vet Card...</p>
                <p className="text-xs text-text-sub mt-0.5">
                  Deciphering handwriting and matching Nigerian vaccination guidelines.
                </p>
              </div>
            </div>
          )}

          {/* Review & Edit Workspace */}
          {imagePreview && !analyzing && (
            <div className="grid gap-5 md:grid-cols-12">
              {/* Photo Preview Pane (Left) */}
              <div className="md:col-span-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-text-sub">
                  <span>Original Document</span>
                </div>
                <div className="relative aspect-[3/4] max-h-[360px] w-full overflow-hidden rounded-xl border border-border bg-black/5">
                  <img
                    src={imagePreview}
                    alt="Scanned Vet Card"
                    className="h-full w-full object-contain"
                  />
                </div>
                {rawNotes && (
                  <div className="rounded-xl border border-border bg-bg p-3 text-[11px] text-text-sub">
                    <span className="font-bold text-text block mb-1">Additional Card Notes:</span>
                    {rawNotes}
                  </div>
                )}
              </div>

              {/* Extracted Fields Form (Right) */}
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-text uppercase tracking-wider">
                      Extracted Records ({extractedItems.length})
                    </h3>
                    <p className="text-[11px] text-text-sub">
                      Review each record and make any corrections before saving.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    <Plus size={13} />
                    Add Another
                  </button>
                </div>

                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {extractedItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 space-y-2.5 transition ${
                        item.selected ? 'border-primary/40 bg-surface' : 'border-border bg-bg opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) => handleUpdateItem(item.id, { selected: e.target.checked })}
                            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                          />
                          <span className="text-xs font-bold text-text">
                            {item.vaccineName || 'Untitled Record'}
                          </span>
                        </label>

                        <div className="flex items-center gap-2">
                          {item.confidence === 'HIGH' && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              High Match
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-text-sub hover:text-red-600 transition p-1"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {item.selected && (
                        <div className="grid gap-2 sm:grid-cols-2 pt-1 text-xs">
                          {/* Vaccine Name */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Vaccine Name *</label>
                            <input
                              type="text"
                              value={item.vaccineName}
                              onChange={(e) => handleUpdateItem(item.id, { vaccineName: e.target.value })}
                              placeholder="e.g. Rabies, DHLPP"
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2.5 text-xs text-text outline-none focus:border-primary"
                            />
                          </div>

                          {/* Standard Template Match */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Standard Template</label>
                            <select
                              value={item.templateId || ''}
                              onChange={(e) => handleUpdateItem(item.id, { templateId: e.target.value || null })}
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2 text-xs text-text outline-none focus:border-primary"
                            >
                              <option value="">Custom Entry</option>
                              {relevantTemplates.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.vaccineName}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Date Administered */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Date Given *</label>
                            <input
                              type="date"
                              value={item.dateAdministered}
                              onChange={(e) => handleUpdateItem(item.id, { dateAdministered: e.target.value })}
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2 text-xs text-text outline-none focus:border-primary"
                            />
                          </div>

                          {/* Next Due Date */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Next Booster Due</label>
                            <input
                              type="date"
                              value={item.nextDueDate}
                              onChange={(e) => handleUpdateItem(item.id, { nextDueDate: e.target.value })}
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2 text-xs text-text outline-none focus:border-primary"
                            />
                          </div>

                          {/* Batch Number */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Batch / Lot #</label>
                            <input
                              type="text"
                              value={item.batchNumber}
                              onChange={(e) => handleUpdateItem(item.id, { batchNumber: e.target.value })}
                              placeholder="Batch number"
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2 text-xs text-text outline-none focus:border-primary"
                            />
                          </div>

                          {/* Vet / Clinic */}
                          <div>
                            <label className="text-[10px] font-bold text-text-sub uppercase">Vet / Clinic</label>
                            <input
                              type="text"
                              value={item.clinicName || item.veterinarianName}
                              onChange={(e) => handleUpdateItem(item.id, { clinicName: e.target.value })}
                              placeholder="Doctor or Clinic name"
                              className="mt-0.5 h-8 w-full rounded-lg border border-border bg-bg px-2 text-xs text-text outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 bg-surface">
          <p className="text-xs text-text-sub">
            {extractedItems.filter((i) => i.selected).length} record(s) selected
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-text hover:bg-bg transition"
            >
              Cancel
            </button>
            {imagePreview && extractedItems.length > 0 && (
              <button
                type="button"
                onClick={handleSaveRecords}
                disabled={saving || extractedItems.filter((i) => i.selected).length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition disabled:opacity-50"
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                {saving ? 'Saving Records...' : 'Save Records to Animal'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
