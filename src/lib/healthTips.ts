import { Species } from '@/generated/prisma/enums'

export interface HealthTip {
  id: string
  species: Species | 'GENERAL'
  title: string
  content: string
  season?: 'HARMATTAN' | 'RAINY' | 'DRY' | 'YEAR_ROUND'
}

export const HEALTH_TIPS: HealthTip[] = [
  // POULTRY
  {
    id: 'tip-poultry-1',
    species: 'POULTRY',
    title: 'Newcastle Disease Harmattan Alert',
    content: 'Harmattan winds carry Newcastle disease virus long distances. Ensure layers and broilers have updated NDV Lasota or Komarov boosters and limit wild bird access.',
    season: 'HARMATTAN',
  },
  {
    id: 'tip-poultry-2',
    species: 'POULTRY',
    title: 'Heat Stress Management for Broilers',
    content: 'During hot afternoons (above 32°C), provide cool clean drinking water with electrolytes or Vitamin C. Avoid feeding during peak heat hours to reduce metabolic stress.',
    season: 'DRY',
  },
  {
    id: 'tip-poultry-3',
    species: 'POULTRY',
    title: 'Gumboro (IBD) Drinking Water Protocol',
    content: 'When administering Gumboro vaccine via drinking water, mix with skimmed milk powder (2g/L) to neutralize residual chlorine and stabilize the live vaccine.',
    season: 'YEAR_ROUND',
  },

  // GOATS & SHEEP
  {
    id: 'tip-goat-1',
    species: 'GOAT',
    title: 'PPR ("Kata") Prevention Before Rains',
    content: 'Peste des Petits Ruminants peaks during rainy transitions. Ensure all kids older than 3 months receive the NVRI attenuated PPR vaccine for lifelong protection.',
    season: 'RAINY',
  },
  {
    id: 'tip-sheep-1',
    species: 'SHEEP',
    title: 'Pasture Worm Surge (Haemonchus contortus)',
    content: 'Early rains trigger larval hatch on morning grasses. Graze sheep after morning dew has dried, and rotate anthelmintics (Albendazole, Levamisole) to prevent worm resistance.',
    season: 'RAINY',
  },
  {
    id: 'tip-goat-2',
    species: 'GOAT',
    title: 'Colostrum Rule for Newborn Kids',
    content: 'Newborn kids must suckle within the first 6 hours of birth to absorb critical maternal antibodies. Frozen goat colostrum can be stored up to 1 year for emergencies.',
    season: 'YEAR_ROUND',
  },

  // CATTLE
  {
    id: 'tip-cattle-1',
    species: 'CATTLE',
    title: 'Tick-Borne Disease & Heartwater Prevention',
    content: 'Amblyomma and Rhipicephalus ticks surge in rainy months. Maintain weekly or bi-weekly acaricide dipping or pour-on regimens to prevent heartwater and babesiosis.',
    season: 'RAINY',
  },
  {
    id: 'tip-cattle-2',
    species: 'CATTLE',
    title: 'Dry Season Mineral Block Supplementation',
    content: 'Dry brown forage is deficient in phosphorus and copper. Keep salt-mineral licks accessible at all times to prevent bone chewing (pica) and poor fertility.',
    season: 'DRY',
  },

  // DOGS
  {
    id: 'tip-dog-1',
    species: 'DOG',
    title: 'Annual Rabies: Public Health & Legal Requirement',
    content: 'Rabies is 100% preventable but 100% fatal. Nigerian public health ordinances mandate annual vaccination for dogs starting at 12 to 16 weeks of age.',
    season: 'YEAR_ROUND',
  },
  {
    id: 'tip-dog-2',
    species: 'DOG',
    title: 'Parvovirus Season Hygiene',
    content: 'Canine parvovirus survives for months in soil and on shoes. Puppies should not walk outside public areas until 2 weeks after their third DHPPiL booster.',
    season: 'YEAR_ROUND',
  },
  {
    id: 'tip-dog-3',
    species: 'DOG',
    title: 'Tick Fever (Babesiosis) Symptoms in Nigeria',
    content: 'If your dog is lethargic, loses appetite, has pale gums, or dark urine, test immediately for tick fever (Babesia canis). Early injectable antiprotozoal treatment saves lives.',
    season: 'RAINY',
  },

  // CATS
  {
    id: 'tip-cat-1',
    species: 'CAT',
    title: 'Indoor Hydration & Urinary Health',
    content: 'Cats have a low thirst drive. During hot weather, offer wet food or running water fountains to prevent urethral blockages and kidney stress.',
    season: 'DRY',
  },

  // PIGS
  {
    id: 'tip-pig-1',
    species: 'PIG',
    title: 'African Swine Fever (ASF) Biosecurity',
    content: 'There is no vaccine for ASF. Strict biosecurity is your only defense: disinfect boots before pen entry, never feed untreated swill, and isolate new arrivals for 30 days.',
    season: 'YEAR_ROUND',
  },

  // RABBITS
  {
    id: 'tip-rabbit-1',
    species: 'RABBIT',
    title: 'Heat Stress Protection for Hutch Rabbits',
    content: 'Rabbits cannot sweat and suffer fatal heat stroke above 30°C. Provide frozen water bottles in hutches and ensure shaded, well-ventilated cross-breeze.',
    season: 'DRY',
  },

  // GENERAL BIOSECURITY
  {
    id: 'tip-general-1',
    species: 'GENERAL',
    title: 'The 30-Day Quarantine Rule for New Stock',
    content: 'Always keep newly bought animals in a separate isolation pen for 30 days. Observe for subclinical symptoms, deworm, and vaccinate before herd mixing.',
    season: 'YEAR_ROUND',
  },
]

export function getHealthTipForUser(preferredSpecies?: Species[]): HealthTip {
  if (preferredSpecies && preferredSpecies.length > 0) {
    const matching = HEALTH_TIPS.filter(
      (t) => t.species === 'GENERAL' || preferredSpecies.includes(t.species as Species)
    )
    if (matching.length > 0) {
      const idx = Math.floor(Math.random() * matching.length)
      return matching[idx]
    }
  }

  const idx = Math.floor(Math.random() * HEALTH_TIPS.length)
  return HEALTH_TIPS[idx]
}
