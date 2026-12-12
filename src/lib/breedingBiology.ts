import { Species } from '@/generated/prisma/enums'

export interface SpeciesBiology {
  gestationDays: number
  estrusCycleDays: number | null // null for induced ovulators like rabbit
  heatDurationDays: number
  deliveryTerm: string // e.g. "Kidding", "Calving", "Farrowing", "Whelping"
  femaleTerm: string   // e.g. "Doe", "Cow", "Sow", "Bitch / Dam"
  maleTerm: string     // e.g. "Buck", "Bull", "Boar", "Sire / Stud"
  offspringTerm: string // e.g. "Kids", "Calves", "Piglets", "Puppies"
}

export const SPECIES_REPRODUCTIVE_DATA: Record<Species, SpeciesBiology> = {
  DOG: {
    gestationDays: 63,
    estrusCycleDays: 180, // ~6 months
    heatDurationDays: 9,
    deliveryTerm: 'Whelping',
    femaleTerm: 'Dam',
    maleTerm: 'Sire / Stud',
    offspringTerm: 'Puppies',
  },
  CAT: {
    gestationDays: 64,
    estrusCycleDays: 21,
    heatDurationDays: 6,
    deliveryTerm: 'Queening',
    femaleTerm: 'Queen',
    maleTerm: 'Tom',
    offspringTerm: 'Kittens',
  },
  GOAT: {
    gestationDays: 150,
    estrusCycleDays: 21,
    heatDurationDays: 2,
    deliveryTerm: 'Kidding',
    femaleTerm: 'Doe',
    maleTerm: 'Buck',
    offspringTerm: 'Kids',
  },
  SHEEP: {
    gestationDays: 147,
    estrusCycleDays: 17,
    heatDurationDays: 1.5,
    deliveryTerm: 'Lambing',
    femaleTerm: 'Ewe',
    maleTerm: 'Ram',
    offspringTerm: 'Lambs',
  },
  CATTLE: {
    gestationDays: 283,
    estrusCycleDays: 21,
    heatDurationDays: 1,
    deliveryTerm: 'Calving',
    femaleTerm: 'Cow / Heifer',
    maleTerm: 'Bull',
    offspringTerm: 'Calves',
  },
  PIG: {
    gestationDays: 114, // 3 months, 3 weeks, 3 days
    estrusCycleDays: 21,
    heatDurationDays: 2,
    deliveryTerm: 'Farrowing',
    femaleTerm: 'Sow / Gilt',
    maleTerm: 'Boar',
    offspringTerm: 'Piglets',
  },
  RABBIT: {
    gestationDays: 31,
    estrusCycleDays: 14,
    heatDurationDays: 14,
    deliveryTerm: 'Kindling',
    femaleTerm: 'Doe',
    maleTerm: 'Buck',
    offspringTerm: 'Kits',
  },
  HORSE: {
    gestationDays: 340,
    estrusCycleDays: 21,
    heatDurationDays: 5,
    deliveryTerm: 'Foaling',
    femaleTerm: 'Mare',
    maleTerm: 'Stallion',
    offspringTerm: 'Foals',
  },
  POULTRY: {
    gestationDays: 21, // incubation days for chickens
    estrusCycleDays: null,
    heatDurationDays: 0,
    deliveryTerm: 'Hatching',
    femaleTerm: 'Hen',
    maleTerm: 'Rooster',
    offspringTerm: 'Chicks',
  },
  BIRD: {
    gestationDays: 18,
    estrusCycleDays: null,
    heatDurationDays: 0,
    deliveryTerm: 'Hatching',
    femaleTerm: 'Hen',
    maleTerm: 'Cock',
    offspringTerm: 'Chicks',
  },
  FISH: {
    gestationDays: 3,
    estrusCycleDays: null,
    heatDurationDays: 0,
    deliveryTerm: 'Spawning',
    femaleTerm: 'Broodstock Female',
    maleTerm: 'Broodstock Male',
    offspringTerm: 'Fry / Fingerlings',
  },
  OTHER: {
    gestationDays: 60,
    estrusCycleDays: 30,
    heatDurationDays: 3,
    deliveryTerm: 'Birth',
    femaleTerm: 'Female',
    maleTerm: 'Male',
    offspringTerm: 'Offspring',
  },
}

export function getBiology(species: Species | string): SpeciesBiology {
  const key = (species as Species) in SPECIES_REPRODUCTIVE_DATA ? (species as Species) : 'OTHER'
  return SPECIES_REPRODUCTIVE_DATA[key]
}

export function calculateExpectedDelivery(breedingDate: Date, species: Species | string): Date {
  const bio = getBiology(species)
  const d = new Date(breedingDate)
  d.setDate(d.getDate() + bio.gestationDays)
  return d
}

export function calculateNextExpectedHeat(heatStartDate: Date, species: Species | string): Date | null {
  const bio = getBiology(species)
  if (!bio.estrusCycleDays) return null
  const d = new Date(heatStartDate)
  d.setDate(d.getDate() + bio.estrusCycleDays)
  return d
}
