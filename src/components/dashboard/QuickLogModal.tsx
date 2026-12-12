'use client'

import { useState, useRef } from 'react'
import {
  Mic,
  Camera,
  FileText,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  Sparkles,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { useAudioRecorder } from '@/lib/audioCompression'
import { compressImage } from '@/lib/imageCompression'
import type { QuickLogResponse } from '@/lib/gemini'

interface QuickLogModalProps {
  isOpen: boolean
  onClose: () => void
  contextAnimalId?: string
}

export function QuickLogModal({ isOpen, onClose, contextAnimalId }: QuickLogModalProps) {
  const [activeTab, setActiveTab] = useState<'voice' | 'text' | 'camera'>('voice')
  const [textInput, setTextInput] = useState('')
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<QuickLogResponse | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Draft form edit state
  const [draftAnimalId, setDraftAnimalId] = useState<string>('')
  const [draftVaccineName, setDraftVaccineName] = useState<string>('')
  const [draftTitle, setDraftTitle] = useState<string>('')
  const [draftDate, setDraftDate] = useState<string>('')
  const [draftVet, setDraftVet] = useState<string>('')
  const [draftCost, setDraftCost] = useState<string>('')
  const [draftNotes, setDraftNotes] = useState<string>('')
  const [selectedBatchAnimalIds, setSelectedBatchAnimalIds] = useState<string[]>([])

  const { isRecording, duration, error: micError, startRecording, stopRecording, cancelRecording } =
    useAudioRecorder()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  if (!isOpen) return null

  const handleClose = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    cancelRecording()
    resetState()
    onClose()
  }

  const resetState = () => {
    setTextInput('')
    setSelectedImage(null)
    setImagePreview(null)
    setResult(null)
    setSaveSuccess(false)
    setSaveError(null)
    setIsLoading(false)
    setIsSaving(false)
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleParse = async (payload: { audioBlob?: Blob; audioMimeType?: string; text?: string; image?: File }) => {
    setIsLoading(true)
    setSaveError(null)

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      const formData = new FormData()
      if (contextAnimalId) formData.append('contextAnimalId', contextAnimalId)

      if (payload.text) {
        formData.append('text', payload.text)
      }

      if (payload.audioBlob) {
        formData.append('audio', payload.audioBlob, `voice-log.${payload.audioMimeType?.includes('mp4') ? 'mp4' : 'webm'}`)
      }

      if (payload.image) {
        const compressed = await compressImage(payload.image)
        formData.append('image', compressed, payload.image.name)
      }

      const res = await fetch('/api/ai/quick-log', {
        method: 'POST',
        body: formData,
        signal: abortController.signal,
      })

      const data: QuickLogResponse = await res.json()
      setResult(data)

      if (data.action === 'DRAFT_GENERATED' && data.extractedData) {
        // Pre-fill editable fields
        setDraftAnimalId(data.matchedAnimal?.id || contextAnimalId || '')
        setDraftVaccineName(data.extractedData.vaccineName || '')
        setDraftTitle(data.extractedData.title || data.extractedData.treatmentGiven || '')
        setDraftDate(data.extractedData.dateAdministered || data.extractedData.datePerformed || new Date().toISOString().split('T')[0])
        setDraftVet(data.extractedData.veterinarianName || '')
        setDraftCost(data.extractedData.costNaira ? String(data.extractedData.costNaira) : '')
        setDraftNotes(data.extractedData.notes || '')

        if (data.matchedGroup?.animals) {
          setSelectedBatchAnimalIds(data.matchedGroup.animals.map((a) => a.id))
        } else if (data.matchedAnimals?.length) {
          setSelectedBatchAnimalIds(data.matchedAnimals.map((a) => a.id))
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setSaveError(err.message || 'Failed to process AI Quick-Log')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceSubmit = async () => {
    try {
      const { blob, mimeType } = await stopRecording()
      await handleParse({ audioBlob: blob, audioMimeType: mimeType })
    } catch (err) {
      console.error('Error stopping recording:', err)
    }
  }

  const handleTextSubmit = async () => {
    if (!textInput.trim()) return
    await handleParse({ text: textInput })
  }

  const handleCameraSubmit = async () => {
    if (!selectedImage) return
    await handleParse({ image: selectedImage })
  }

  const handleSaveToDatabase = async () => {
    if (!result || result.action !== 'DRAFT_GENERATED') return
    setIsSaving(true)
    setSaveError(null)

    try {
      const isVaccination = result.recordType === 'VACCINATION'
      const isBatch = Boolean(result.isBatch && selectedBatchAnimalIds.length > 0)

      if (isBatch) {
        // Batch endpoint
        const res = await fetch('/api/health/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: isVaccination ? 'VACCINATION' : 'TREATMENT',
            animalIds: selectedBatchAnimalIds,
            vaccineName: isVaccination ? draftVaccineName : undefined,
            templateId: result.extractedData?.templateId,
            dateAdministered: isVaccination ? draftDate : undefined,
            type: !isVaccination ? result.extractedData?.type || 'DEWORMING' : undefined,
            title: !isVaccination ? draftTitle || 'Treatment' : undefined,
            datePerformed: !isVaccination ? draftDate : undefined,
            veterinarianName: draftVet || undefined,
            costNaira: draftCost ? parseInt(draftCost, 10) : undefined,
            notes: draftNotes || undefined,
          }),
        })

        if (!res.ok) throw new Error('Failed to save batch record')
      } else {
        // Single record endpoint
        const endpoint = isVaccination ? '/api/health/vaccinations' : '/api/health/treatments'
        const payload = isVaccination
          ? {
              animalId: draftAnimalId,
              vaccineName: draftVaccineName,
              templateId: result.extractedData?.templateId,
              dateAdministered: draftDate,
              veterinarianName: draftVet,
              costNaira: draftCost ? parseInt(draftCost, 10) : undefined,
              notes: draftNotes,
            }
          : {
              animalId: draftAnimalId,
              type: result.extractedData?.type || 'DEWORMING',
              title: draftTitle || 'Field Treatment',
              datePerformed: draftDate,
              veterinarianName: draftVet,
              costNaira: draftCost ? parseInt(draftCost, 10) : undefined,
              notes: draftNotes,
            }

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) throw new Error('Failed to save health record')
      }

      setSaveSuccess(true)
      setTimeout(() => {
        handleClose()
        window.location.reload()
      }, 1500)
    } catch (err: any) {
      setSaveError(err.message || 'Error committing record to database')
    } finally {
      setIsSaving(false)
    }
  }

  const remainingQuota = result?.quotaRemaining ?? 15
  const isQuotaLow = remainingQuota <= 4

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-linear-to-r from-emerald-50 to-teal-50/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">AI Quick-Log Assistant</h2>
              <p className="text-xs text-gray-500">Record health events with voice, text, or snapshot</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 70% Quota Warning Banner */}
        {isQuotaLow && (
          <div className="px-6 py-2.5 bg-amber-50 border-b border-amber-200/60 flex items-center gap-2 text-xs text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Quota Notice:</strong> {remainingQuota} of 15 daily AI logs remaining today.
            </span>
          </div>
        )}

        <div className="p-6">
          {saveSuccess ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">Record Saved Successfully!</h3>
              <p className="text-xs text-gray-500">Your health event has been recorded to SafePaws database.</p>
            </div>
          ) : result?.action === 'DRAFT_GENERATED' ? (
            /* Editable Draft Confirmation Gate */
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div className="text-xs text-emerald-900">
                  <span className="font-semibold">Draft Extracted: </span>
                  Please verify fields below before saving.
                </div>
              </div>

              {result.prescriptiveWarning && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <strong>Veterinary Notice:</strong> {result.prescriptiveWarning}
                  </div>
                </div>
              )}

              {/* Form Fields */}
              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Event Type
                  </label>
                  <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-100 text-emerald-800">
                    {result.recordType}
                  </span>
                </div>

                {result.recordType === 'VACCINATION' ? (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Vaccine Name *
                    </label>
                    <input
                      type="text"
                      value={draftVaccineName}
                      onChange={(e) => setDraftVaccineName(e.target.value)}
                      placeholder="e.g. Anti-Rabies (Rabisin)"
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Treatment Title *
                    </label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g. Deworming with Ivomate"
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      value={draftDate}
                      onChange={(e) => setDraftDate(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Cost (₦)
                    </label>
                    <input
                      type="number"
                      value={draftCost}
                      onChange={(e) => setDraftCost(e.target.value)}
                      placeholder="e.g. 5000"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Veterinarian Name
                  </label>
                  <input
                    type="text"
                    value={draftVet}
                    onChange={(e) => setDraftVet(e.target.value)}
                    placeholder="e.g. Dr. Sanusi"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>

                {/* Batch multi-animal selection chips if group detected */}
                {(result.matchedGroup || (result.matchedAnimals && result.matchedAnimals.length > 1)) && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Target Animals ({selectedBatchAnimalIds.length} selected)
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 border rounded-lg bg-gray-50">
                      {(result.matchedGroup?.animals || result.matchedAnimals || []).map((animal) => {
                        const isChecked = selectedBatchAnimalIds.includes(animal.id)
                        return (
                          <button
                            key={animal.id}
                            type="button"
                            onClick={() => {
                              setSelectedBatchAnimalIds((prev) =>
                                isChecked ? prev.filter((id) => id !== animal.id) : [...prev, animal.id]
                              )
                            }}
                            className={`px-2.5 py-1 text-xs rounded-full border transition-all ${
                              isChecked
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : 'bg-white text-gray-600 border-gray-200'
                            }`}
                          >
                            {animal.name} {animal.earTagNumber ? `(#${animal.earTagNumber})` : ''}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {saveError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSaveToDatabase}
                  disabled={isSaving || (result.recordType === 'VACCINATION' && !draftVaccineName) || (result.recordType === 'TREATMENT' && !draftTitle)}
                  className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Confirm & Save
                </button>
                <button
                  type="button"
                  onClick={resetState}
                  className="py-2.5 px-4 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  New Input
                </button>
              </div>
            </div>
          ) : result?.action === 'REJECTED_PRESCRIPTION_REQUEST' ? (
            /* Medical Prescriptive Refusal */
            <div className="space-y-4 py-4 text-center">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">Veterinary Prescription Notice</h3>
              <p className="text-xs text-gray-600 leading-relaxed max-w-sm mx-auto">
                {result.refusalReason || 'SafePaws AI Quick-Log is a clerical recording tool and cannot diagnose animal sickness or recommend drug dosages.'}
              </p>
              <button
                onClick={resetState}
                className="mt-2 py-2 px-4 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-800"
              >
                Try Again with Observed Event
              </button>
            </div>
          ) : result?.action === 'QUOTA_EXHAUSTED' ? (
            /* Quota Exhausted Notice */
            <div className="space-y-4 py-4 text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">Daily Quota Reached</h3>
              <p className="text-xs text-gray-600 leading-relaxed max-w-sm mx-auto">
                You have reached your 15 daily AI Quick-Logs. Please record your health entries manually on the dashboard.
              </p>
              <button
                onClick={handleClose}
                className="py-2 px-4 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700"
              >
                Go to Manual Form
              </button>
            </div>
          ) : isLoading ? (
            /* Loading State */
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
              <p className="text-sm font-medium text-gray-700">Analyzing note with Gemini AI...</p>
              <p className="text-xs text-gray-400">Extracting animal names, dates, and dosages</p>
            </div>
          ) : (
            /* Input Tabs Stage */
            <div className="space-y-4">
              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-xl text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab('voice')}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'voice' ? 'bg-white text-emerald-700 shadow-xs font-semibold' : 'text-gray-600'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  Voice
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('text')}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'text' ? 'bg-white text-emerald-700 shadow-xs font-semibold' : 'text-gray-600'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('camera')}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'camera' ? 'bg-white text-emerald-700 shadow-xs font-semibold' : 'text-gray-600'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  Photo
                </button>
              </div>

              {/* Tab 1: Voice */}
              {activeTab === 'voice' && (
                <div className="py-8 text-center space-y-4">
                  {micError ? (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl">
                      {micError}
                    </div>
                  ) : isRecording ? (
                    <div className="space-y-4">
                      <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                        <Mic className="w-8 h-8" />
                      </div>
                      <div className="text-xl font-bold text-gray-900 font-mono">
                        00:{duration.toString().padStart(2, '0')} / 00:30
                      </div>
                      <p className="text-xs text-gray-500">Speaking... tap button below when finished</p>
                      <button
                        onClick={handleVoiceSubmit}
                        className="py-2.5 px-6 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-xs"
                      >
                        Finish & Process
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <button
                        onClick={startRecording}
                        className="w-20 h-20 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center mx-auto shadow-lg hover:scale-105 transition-all"
                      >
                        <Mic className="w-8 h-8" />
                      </button>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-800">Tap to Start Recording</h4>
                        <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                          e.g. &ldquo;Gave Bella her annual Rabisin booster today, cost was 5000 naira, Dr. Musa administered it&rdquo;
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Text */}
              {activeTab === 'text' && (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type or paste quick note... e.g. Dewormed all goats in Pen B with Ivomate today"
                    className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    onClick={handleTextSubmit}
                    disabled={!textInput.trim()}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-xs"
                  >
                    Extract Health Record
                  </button>
                </div>
              )}

              {/* Tab 3: Camera */}
              {activeTab === 'camera' && (
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  {imagePreview ? (
                    <div className="space-y-3 text-center">
                      <div className="relative w-full h-44 rounded-xl overflow-hidden border border-gray-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <button
                        onClick={handleCameraSubmit}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl"
                      >
                        Extract from Photo
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-12 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-50/20 transition-all text-gray-500 hover:text-emerald-700"
                    >
                      <Camera className="w-8 h-8 text-gray-400" />
                      <span className="text-xs font-semibold">Snap Photo of Note or Receipt</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
