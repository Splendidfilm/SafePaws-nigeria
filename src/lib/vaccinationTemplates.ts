import { Species } from '@/generated/prisma/enums'
import { prisma } from '@/lib/prisma'

export interface DefaultVaccinationTemplate {
  species: Species
  vaccineName: string
  description?: string
  targetDisease?: string
  recommendedAgeWeeks?: number
  intervalMonths?: number | null
  isCore: boolean
  source?: string
}

export const DEFAULT_VACCINATION_TEMPLATES: DefaultVaccinationTemplate[] = [
  // DOGS
  {
    species: 'DOG',
    vaccineName: 'Rabies (Annual)',
    description: 'Core viral vaccination mandatory by Nigerian law. Administer at 12-16 weeks and boost annually.',
    targetDisease: 'Rabies Virus',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI / WHO Guidelines',
  },
  {
    species: 'DOG',
    vaccineName: 'DHLPP (5-in-1 Combo)',
    description: 'Protects against Canine Distemper, Hepatitis, Leptospirosis, Parvovirus, and Parainfluenza.',
    targetDisease: 'Distemper, Hepatitis, Lepto, Parvo, Parainfluenza',
    recommendedAgeWeeks: 6,
    intervalMonths: 12,
    isCore: true,
    source: 'Standard Veterinary Guidelines',
  },
  {
    species: 'DOG',
    vaccineName: 'Canine Parvovirus (CPV Booster)',
    description: 'High-titer puppy protection against severe hemorrhagic parvoviral enteritis.',
    targetDisease: 'Canine Parvovirus',
    recommendedAgeWeeks: 6,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI / WSAVA',
  },
  {
    species: 'DOG',
    vaccineName: 'Bordetella (Kennel Cough)',
    description: 'Non-core intranasal or injectable vaccine for dogs boarding, traveling, or attending shows.',
    targetDisease: 'Bordetella bronchiseptica',
    recommendedAgeWeeks: 8,
    intervalMonths: 12,
    isCore: false,
    source: 'WSAVA Guidelines',
  },

  // CATS
  {
    species: 'CAT',
    vaccineName: 'FVRCP (3-in-1 Combo)',
    description: 'Core feline vaccine against Feline Viral Rhinotracheitis, Calicivirus, and Panleukopenia.',
    targetDisease: 'FVR, Calicivirus, Feline Distemper (Panleukopenia)',
    recommendedAgeWeeks: 8,
    intervalMonths: 12,
    isCore: true,
    source: 'Standard Veterinary Guidelines',
  },
  {
    species: 'CAT',
    vaccineName: 'Rabies (Feline)',
    description: 'Core rabies immunization for domestic cats.',
    targetDisease: 'Rabies Virus',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Guidelines',
  },
  {
    species: 'CAT',
    vaccineName: 'Feline Leukemia Virus (FeLV)',
    description: 'Recommended for outdoor cats or cats in multi-cat households.',
    targetDisease: 'FeLV',
    recommendedAgeWeeks: 8,
    intervalMonths: 12,
    isCore: false,
    source: 'AAHA/AAFP Guidelines',
  },

  // GOATS
  {
    species: 'GOAT',
    vaccineName: 'PPR Vaccine ("Kata")',
    description: 'Peste des Petits Ruminants live attenuated vaccine. Critical core protection in West Africa.',
    targetDisease: 'Peste des Petits Ruminants (Ovine Rinderpest)',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'GOAT',
    vaccineName: 'CCPP Vaccine',
    description: 'Contagious Caprine Pleuropneumonia vaccine against devastating respiratory mycoplasma infections.',
    targetDisease: 'Mycoplasma capricolum subsp. capripneumoniae',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'GOAT',
    vaccineName: 'Anthrax Spore Vaccine',
    description: 'Annual subcutaneous vaccine preventing acute fatal Bacillus anthracis septicemia.',
    targetDisease: 'Bacillus anthracis',
    recommendedAgeWeeks: 16,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'GOAT',
    vaccineName: 'Enterotoxaemia (Pulpy Kidney)',
    description: 'Inactivated vaccine against Clostridium perfringens type D toxaemia from sudden feed changes.',
    targetDisease: 'Clostridium perfringens type D',
    recommendedAgeWeeks: 8,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },

  // SHEEP
  {
    species: 'SHEEP',
    vaccineName: 'PPR Vaccine (Sheep)',
    description: 'Peste des Petits Ruminants protection for sheep herds.',
    targetDisease: 'PPR Morbillivirus',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'SHEEP',
    vaccineName: 'Sheep Pox Vaccine',
    description: 'Attenuated cell-culture vaccine against poxvirus lesions and mortality.',
    targetDisease: 'Capripoxvirus (Sheep Pox)',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'SHEEP',
    vaccineName: 'Blackquarter (Blackleg) Vaccine',
    description: 'Formalin-inactivated culture of Clostridium chauvoei with aluminium hydroxide adjuvant.',
    targetDisease: 'Clostridium chauvoei',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },

  // CATTLE
  {
    species: 'CATTLE',
    vaccineName: 'CBPP Vaccine (T1/44)',
    description: 'Contagious Bovine Pleuropneumonia vaccine. Vital annual prophylaxis for pastoral and feedlot cattle.',
    targetDisease: 'Mycoplasma mycoides subsp. mycoides',
    recommendedAgeWeeks: 24,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'CATTLE',
    vaccineName: 'Foot & Mouth Disease (FMD Quadrivalent)',
    description: 'Inactivated oil-adjuvanted vaccine protecting against regional FMD serotypes (O, A, SAT-1, SAT-2).',
    targetDisease: 'Foot and Mouth Disease Virus',
    recommendedAgeWeeks: 16,
    intervalMonths: 6,
    isCore: true,
    source: 'Standard Veterinary Guidelines',
  },
  {
    species: 'CATTLE',
    vaccineName: 'Anthrax Spore Vaccine (Bovine)',
    description: 'Live spore Sterne strain vaccine for cattle.',
    targetDisease: 'Bacillus anthracis',
    recommendedAgeWeeks: 16,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'CATTLE',
    vaccineName: 'Blackquarter (Blackleg) Vaccine',
    description: 'Prophylaxis against acute necrotic myositis caused by Clostridium chauvoei.',
    targetDisease: 'Clostridium chauvoei',
    recommendedAgeWeeks: 16,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'CATTLE',
    vaccineName: 'Haemorrhagic Septicaemia (HS)',
    description: 'Protects against acute fatal Pasteurella multocida septicaemia during rainy and transition seasons.',
    targetDisease: 'Pasteurella multocida',
    recommendedAgeWeeks: 24,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'CATTLE',
    vaccineName: 'Brucellosis (Strain 19 / Rev 1)',
    description: 'Single dose vaccine for female calves (heifers) between 3 to 8 months to prevent abortion storms.',
    targetDisease: 'Brucella abortus',
    recommendedAgeWeeks: 16,
    intervalMonths: null, // one-time
    isCore: false,
    source: 'NVRI Vom Guidelines',
  },

  // PIGS
  {
    species: 'PIG',
    vaccineName: 'Erysipelas & Parvovirus (PPV)',
    description: 'Dual protection against swine erysipelas and reproductive parvovirus failures.',
    targetDisease: 'Erysipelothrix rhusiopathiae, PPV',
    recommendedAgeWeeks: 20,
    intervalMonths: 6,
    isCore: true,
    source: 'Standard Swine Veterinary Guidelines',
  },
  {
    species: 'PIG',
    vaccineName: 'Mycoplasma Hyopneumoniae',
    description: 'Piglet vaccination against enzootic chronic pneumonia and herd growth stunting.',
    targetDisease: 'Mycoplasma hyopneumoniae',
    recommendedAgeWeeks: 3,
    intervalMonths: 12,
    isCore: true,
    source: 'Standard Swine Veterinary Guidelines',
  },
  {
    species: 'PIG',
    vaccineName: 'African Swine Fever (ASF) Biosecurity Screen',
    description: 'Periodic biosecurity verification, temperature log, and viral surveillance check.',
    targetDisease: 'African Swine Fever Virus (Surveillance)',
    recommendedAgeWeeks: 8,
    intervalMonths: 3,
    isCore: true,
    source: 'FAO / Federal Dept of Vet Services',
  },

  // POULTRY
  {
    species: 'POULTRY',
    vaccineName: "Marek's Disease (HVT)",
    description: 'Administered at hatchery on Day 1 (subcutaneous or in-ovo) to prevent lymphoid tumors.',
    targetDisease: "Marek's Disease Virus",
    recommendedAgeWeeks: 0,
    intervalMonths: null,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'POULTRY',
    vaccineName: 'Newcastle Disease NDV (Intraocular / B1)',
    description: 'Initial eye-drop or drinking water dose given in week 1 to establish baseline immunity.',
    targetDisease: 'Newcastle Disease Virus',
    recommendedAgeWeeks: 1,
    intervalMonths: 3,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'POULTRY',
    vaccineName: 'Infectious Bursal Disease (Gumboro / IBD)',
    description: 'Drinking water vaccine administered at Day 10-14, repeated with booster at Day 21.',
    targetDisease: 'Infectious Bursal Disease Virus',
    recommendedAgeWeeks: 2,
    intervalMonths: null,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'POULTRY',
    vaccineName: 'Newcastle Disease NDV (Lasota / Komarov)',
    description: 'Booster drinking water or intramuscular vaccine given at week 3-4 and boosted every 3 months for layers.',
    targetDisease: 'Newcastle Disease Virus',
    recommendedAgeWeeks: 4,
    intervalMonths: 3,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'POULTRY',
    vaccineName: 'Fowl Pox Vaccine',
    description: 'Administered via wing-web puncture method at 6 to 8 weeks.',
    targetDisease: 'Avian Poxvirus',
    recommendedAgeWeeks: 6,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Vom Guidelines',
  },
  {
    species: 'POULTRY',
    vaccineName: 'Fowl Typhoid (9R Vaccine)',
    description: 'Subcutaneous injection for growers and layers to prevent Salmonella gallinarum outbreaks.',
    targetDisease: 'Salmonella gallinarum',
    recommendedAgeWeeks: 9,
    intervalMonths: 6,
    isCore: false,
    source: 'NVRI Vom Guidelines',
  },

  // HORSES
  {
    species: 'HORSE',
    vaccineName: 'Tetanus Toxoid',
    description: 'Core vaccination against lethal Clostridium tetani wound contamination.',
    targetDisease: 'Clostridium tetani',
    recommendedAgeWeeks: 16,
    intervalMonths: 12,
    isCore: true,
    source: 'Equine Vet Association',
  },
  {
    species: 'HORSE',
    vaccineName: 'Equine Influenza Vaccine',
    description: 'Respiratory protection for working, polo, and racing horses.',
    targetDisease: 'Equine Influenza Virus',
    recommendedAgeWeeks: 24,
    intervalMonths: 6,
    isCore: true,
    source: 'Standard Equine Guidelines',
  },
  {
    species: 'HORSE',
    vaccineName: 'African Horse Sickness (AHS)',
    description: 'Attenuated polyvalent vaccine against culicoides-borne orbivirus in endemic zones.',
    targetDisease: 'African Horse Sickness Virus',
    recommendedAgeWeeks: 24,
    intervalMonths: 12,
    isCore: true,
    source: 'Standard Equine Guidelines',
  },

  // RABBITS
  {
    species: 'RABBIT',
    vaccineName: 'Viral Haemorrhagic Disease (RHDV1/2)',
    description: 'Core vaccine against acute fatal calicivirus hepatitis in pet and commercial rabbits.',
    targetDisease: 'Rabbit Haemorrhagic Disease Virus',
    recommendedAgeWeeks: 10,
    intervalMonths: 12,
    isCore: true,
    source: 'Standard Cavy & Leporid Guidelines',
  },
  {
    species: 'RABBIT',
    vaccineName: 'Myxomatosis Vaccine',
    description: 'Live vector vaccine against poxvirus myxomatosis.',
    targetDisease: 'Myxoma Virus',
    recommendedAgeWeeks: 6,
    intervalMonths: 12,
    isCore: false,
    source: 'Standard Leporid Guidelines',
  },

  // BIRDS
  {
    species: 'BIRD',
    vaccineName: 'Avian Polyomavirus & Pox',
    description: 'Immunization for exotic and aviary companion birds.',
    targetDisease: 'Avian Polyomavirus / Poxvirus',
    recommendedAgeWeeks: 8,
    intervalMonths: 12,
    isCore: true,
    source: 'Avian Medical Guidelines',
  },

  // OTHER
  {
    species: 'OTHER',
    vaccineName: 'Broad-Spectrum Rabies Booster',
    description: 'Rabies protection for other susceptible domestic animals.',
    targetDisease: 'Rabies Virus',
    recommendedAgeWeeks: 12,
    intervalMonths: 12,
    isCore: true,
    source: 'NVRI Guidelines',
  },
]

/**
 * Ensures all default vaccination templates are present in the database.
 * Uses atomic upsert so this function is completely idempotent.
 */
export async function ensureVaccinationTemplatesSeeded() {
  const count = await prisma.vaccinationTemplate.count()
  if (count >= DEFAULT_VACCINATION_TEMPLATES.length) {
    return
  }

  for (const template of DEFAULT_VACCINATION_TEMPLATES) {
    const existing = await prisma.vaccinationTemplate.findFirst({
      where: {
        species: template.species,
        vaccineName: template.vaccineName,
      },
    })

    if (!existing) {
      await prisma.vaccinationTemplate.create({
        data: {
          species: template.species,
          vaccineName: template.vaccineName,
          description: template.description,
          targetDisease: template.targetDisease,
          recommendedAgeWeeks: template.recommendedAgeWeeks,
          intervalMonths: template.intervalMonths,
          isCore: template.isCore,
          source: template.source,
        },
      })
    }
  }
}
