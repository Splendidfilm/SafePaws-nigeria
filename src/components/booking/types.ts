export type ServiceType = 'standard' | 'same_day' | 'express'

export type Species =
  | 'DOG'
  | 'CAT'
  | 'BIRD'
  | 'RABBIT'
  | 'GOAT'
  | 'SHEEP'
  | 'CATTLE'
  | 'PIG'
  | 'POULTRY'
  | 'HORSE'
  | 'FISH'
  | 'OTHER'

export type AnimalOption = {
  id: string
  name: string
  species: Species
  type?: Species // backward compatibility
  breed: string | null
  dateOfBirth: string | null
  weightKg: number | null
  photoUrl?: string | null
  earTagNumber?: string | null
}

// Backward compatibility alias
export type PetOption = AnimalOption

export interface BookingData {
  // Step 1 — Journey
  pickupAddress: string
  dropoffAddress: string
  journeyDate: string
  timeWindow: string
  serviceType: ServiceType

  // Step 2 — Animal
  animalId: string
  petId: string // kept in sync with animalId
  needsMedication: boolean
  medicationDetails: string
  dietaryRequirements: string
  behaviouralNotes: string

  // Step 3 — Review
  agreedToTerms: boolean
}

export const EMPTY_BOOKING: BookingData = {
  pickupAddress: '',
  dropoffAddress: '',
  journeyDate: '',
  timeWindow: '',
  serviceType: 'standard',
  animalId: '',
  petId: '',
  needsMedication: false,
  medicationDetails: '',
  dietaryRequirements: '',
  behaviouralNotes: '',
  agreedToTerms: false,
}

export const SERVICE_CONFIG = {
  standard: {
    label: 'Standard',
    tagline: 'For planned animal transport.',
    detail: 'Availability and the final quote are confirmed by the team.',
    badge: null,
  },
  same_day: {
    label: 'Urgent',
    tagline: 'For time-sensitive transport requests.',
    detail: 'Date and availability must be confirmed by the team.',
    badge: null,
  },
  express: {
    label: 'Express',
    tagline: 'Request priority transport.',
    detail: 'Route, availability, and service details are confirmed by the team.',
    badge: null,
  },
} as const

// Tomorrow's date in YYYY-MM-DD (min date for booking, per TRD)
export function tomorrowDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date()).split('-').map(Number)
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1)).toISOString().slice(0, 10)
}
