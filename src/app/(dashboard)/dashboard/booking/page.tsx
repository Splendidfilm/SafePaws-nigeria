'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { StepIndicator } from '@/components/booking/StepIndicator'
import { Step1Journey } from '@/components/booking/Step1Journey'
import { Step2Pet } from '@/components/booking/Step2Pet'
import { Step3Review } from '@/components/booking/Step3Review'
import { PriceSummary } from '@/components/booking/PriceSummary'
import { BookingData, EMPTY_BOOKING, PetOption } from '@/components/booking/types'

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

const DRAFT_STORAGE_KEY = 'safepaws_booking_draft'

export default function BookingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [dir, setDir] = useState(1)
  const [data, setData] = useState<BookingData>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY)
        if (saved) {
          const parsed = JSON.parse(saved)
          if (parsed && typeof parsed === 'object') {
            return { ...EMPTY_BOOKING, ...parsed }
          }
        }
      } catch {
        // Ignore storage read/parse error
      }
    }
    return EMPTY_BOOKING
  })
  const [pets, setPets] = useState<PetOption[]>([])
  const [petsLoading, setPetsLoading] = useState(true)
  const [petsError, setPetsError] = useState('')

  // Persist draft to sessionStorage whenever booking data changes
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return
      // Only persist if something has been entered
      const hasContent =
        data.pickupAddress ||
        data.dropoffAddress ||
        data.animalId ||
        data.petId ||
        data.medicationDetails ||
        data.dietaryRequirements ||
        data.behaviouralNotes
      if (hasContent) {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data))
      }
    } catch {
      // Ignore storage write error
    }
  }, [data])

  useEffect(() => {
    let cancelled = false
    fetch('/api/animals')
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Could not load your animals.')
        if (!cancelled) setPets(result.animals || result.pets || [])
      })
      .catch((error) => {
        if (!cancelled) setPetsError(error instanceof Error ? error.message : 'Could not load your animals.')
      })
      .finally(() => { if (!cancelled) setPetsLoading(false) })
    return () => { cancelled = true }
  }, [])

  function patch(update: Partial<BookingData>) {
    setData((previous) => ({ ...previous, ...update }))
  }
  function goNext() { setDir(1); setStep((current) => Math.min(current + 1, 3)) }
  function goBack() { setDir(-1); setStep((current) => Math.max(current - 1, 1)) }

  const handleAnimalAdded = (newAnimal: PetOption) => {
    setPets((prev) => {
      const exists = prev.some((p) => p.id === newAnimal.id)
      return exists ? prev : [newAnimal, ...prev]
    })
  }

  return (
    <div className="w-full" style={{ background: 'var(--color-bg)' }}>
      <div className="mx-auto max-w-[1280px] px-0 py-2 lg:px-2">
        <StepIndicator currentStep={step} />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="overflow-hidden lg:col-span-8">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={step}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                {step === 1 && (
                  <Step1Journey data={data} onChange={patch} onNext={goNext} onCancel={() => router.push('/dashboard')} />
                )}
                {step === 2 && (
                  <Step2Pet
                    data={data}
                    onChange={patch}
                    onNext={goNext}
                    onBack={goBack}
                    pets={pets}
                    petsLoading={petsLoading}
                    petsError={petsError}
                    onAnimalAdded={handleAnimalAdded}
                  />
                )}
                {step === 3 && (
                  <Step3Review
                    data={data}
                    onChange={patch}
                    onBack={goBack}
                    pets={pets}
                    onCreated={(bookingId) => {
                      try {
                        if (typeof window !== 'undefined') {
                          sessionStorage.removeItem(DRAFT_STORAGE_KEY)
                        }
                      } catch {
                        // Ignore
                      }
                      router.push(`/dashboard/bookings/${bookingId}?created=1`)
                    }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="lg:col-span-4">
            <PriceSummary serviceType={data.serviceType} pickupAddress={data.pickupAddress} dropoffAddress={data.dropoffAddress} />
          </div>
        </div>
      </div>
    </div>
  )
}
