/**
 * SafePaws Nigeria - Client-side CSV & Data Export Utilities
 * Allows farmers and pet owners to export records to Excel / CSV spreadsheets.
 */

function escapeCsvCell(value: any): string {
  if (value === null || value === undefined) return '""'
  const stringValue = String(value).replace(/"/g, '""')
  return `"${stringValue}"`
}

function triggerDownload(content: string, filename: string, mimeType = 'text/csv;charset=utf-8;') {
  // UTF-8 BOM ensures Excel on Windows correctly detects utf-8 characters
  const blob = new Blob(['\uFEFF' + content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const getTodayStr = () => new Date().toISOString().slice(0, 10)

// ─────────────────────────────────────────────────────────────────────────────
// 1. Animals & Livestock Export
// ─────────────────────────────────────────────────────────────────────────────

export function exportAnimalsToCsv(animals: any[]) {
  const headers = [
    'Name',
    'Species',
    'Breed',
    'Sex',
    'Date of Birth',
    'Colour',
    'Weight (kg)',
    'Status',
    'Group / Herd',
    'Microchip ID',
    'Ear Tag Number',
    'Leg Band Number',
    'Tattoo Number',
    'Registration Number',
    'Acquisition Method',
    'Acquisition Date',
    'Acquisition Source',
    'Allergies',
    'Medical Notes',
  ]

  const rows = animals.map((a) => [
    escapeCsvCell(a.name),
    escapeCsvCell(a.species),
    escapeCsvCell(a.breed),
    escapeCsvCell(a.sex),
    escapeCsvCell(a.dateOfBirth ? a.dateOfBirth.slice(0, 10) : ''),
    escapeCsvCell(a.colour),
    escapeCsvCell(a.weightKg),
    escapeCsvCell(a.status),
    escapeCsvCell(a.group?.name || ''),
    escapeCsvCell(a.microchipId),
    escapeCsvCell(a.earTagNumber),
    escapeCsvCell(a.legBandNumber),
    escapeCsvCell(a.tattooNumber),
    escapeCsvCell(a.registrationNumber),
    escapeCsvCell(a.acquisitionMethod),
    escapeCsvCell(a.acquisitionDate ? a.acquisitionDate.slice(0, 10) : ''),
    escapeCsvCell(a.acquisitionSource),
    escapeCsvCell(a.allergies),
    escapeCsvCell(a.medicalNotes),
  ])

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n')
  triggerDownload(csvContent, `safepaws_animals_roster_${getTodayStr()}.csv`)
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Health, Vaccination & Treatment Export
// ─────────────────────────────────────────────────────────────────────────────

export function exportHealthRecordsToCsv(
  vaccinations: any[] = [],
  treatments: any[] = []
) {
  const lines: string[] = []

  // Section 1: Vaccinations
  lines.push('--- VACCINATION RECORDS ---')
  lines.push([
    'Animal Name',
    'Species',
    'Vaccine Name',
    'Target Disease',
    'Date Administered',
    'Next Due Date',
    'Batch Number',
    'Cost (NGN)',
    'Veterinarian',
    'Notes',
  ].join(','))

  vaccinations.forEach((v) => {
    lines.push([
      escapeCsvCell(v.animal?.name || 'Unknown'),
      escapeCsvCell(v.animal?.species || ''),
      escapeCsvCell(v.vaccineName),
      escapeCsvCell(v.template?.targetDisease || ''),
      escapeCsvCell(v.dateAdministered ? v.dateAdministered.slice(0, 10) : ''),
      escapeCsvCell(v.nextDueDate ? v.nextDueDate.slice(0, 10) : ''),
      escapeCsvCell(v.batchNumber),
      escapeCsvCell(v.costNaira),
      escapeCsvCell(v.veterinarianName),
      escapeCsvCell(v.notes),
    ].join(','))
  })

  lines.push('')
  lines.push('--- MEDICAL TREATMENTS & DEWORMINGS ---')
  lines.push([
    'Animal Name',
    'Species',
    'Type',
    'Title / Condition',
    'Diagnosis',
    'Treatment Given',
    'Date Performed',
    'Follow-up Date',
    'Clinic / Facility',
    'Veterinarian',
    'Cost (NGN)',
    'Outcome',
  ].join(','))

  treatments.forEach((t) => {
    lines.push([
      escapeCsvCell(t.animal?.name || 'Unknown'),
      escapeCsvCell(t.animal?.species || ''),
      escapeCsvCell(t.type),
      escapeCsvCell(t.title),
      escapeCsvCell(t.diagnosis),
      escapeCsvCell(t.treatmentGiven),
      escapeCsvCell(t.datePerformed ? t.datePerformed.slice(0, 10) : ''),
      escapeCsvCell(t.followUpDate ? t.followUpDate.slice(0, 10) : ''),
      escapeCsvCell(t.clinicName),
      escapeCsvCell(t.veterinarianName),
      escapeCsvCell(t.costNaira),
      escapeCsvCell(t.outcome),
    ].join(','))
  })

  triggerDownload(lines.join('\r\n'), `safepaws_health_ledger_${getTodayStr()}.csv`)
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Breeding & Reproduction Export
// ─────────────────────────────────────────────────────────────────────────────

export function exportBreedingRecordsToCsv(
  heats: any[] = [],
  breedings: any[] = [],
  births: any[] = []
) {
  const lines: string[] = []

  // Gestation / Mating Records
  lines.push('--- BREEDING & GESTATION RECORDS ---')
  lines.push([
    'Dam (Mother)',
    'Species',
    'Sire (Father)',
    'Breeding Date',
    'Method',
    'Pregnancy Status',
    'Gestation Days',
    'Expected Delivery Date',
    'Actual Delivery Date',
    'Technician / Inseminator',
    'Cost (NGN)',
    'Notes',
  ].join(','))

  breedings.forEach((b) => {
    lines.push([
      escapeCsvCell(b.dam?.name || 'Dam'),
      escapeCsvCell(b.dam?.species || ''),
      escapeCsvCell(b.sire?.name || b.sireName || 'Unspecified'),
      escapeCsvCell(b.breedingDate ? b.breedingDate.slice(0, 10) : ''),
      escapeCsvCell(b.method),
      escapeCsvCell(b.pregnancyStatus),
      escapeCsvCell(b.gestationDays),
      escapeCsvCell(b.expectedDeliveryDate ? b.expectedDeliveryDate.slice(0, 10) : ''),
      escapeCsvCell(b.actualDeliveryDate ? b.actualDeliveryDate.slice(0, 10) : ''),
      escapeCsvCell(b.technicianName),
      escapeCsvCell(b.costNaira),
      escapeCsvCell(b.notes),
    ].join(','))
  })

  lines.push('')
  lines.push('--- HEAT CYCLES (ESTRUS) ---')
  lines.push([
    'Female Animal',
    'Species',
    'Start Date',
    'End Date',
    'Signs Observed',
    'Next Expected Heat',
    'Status',
    'Notes',
  ].join(','))

  heats.forEach((h) => {
    lines.push([
      escapeCsvCell(h.animal?.name || ''),
      escapeCsvCell(h.animal?.species || ''),
      escapeCsvCell(h.startDate ? h.startDate.slice(0, 10) : ''),
      escapeCsvCell(h.endDate ? h.endDate.slice(0, 10) : ''),
      escapeCsvCell(h.signsObserved),
      escapeCsvCell(h.nextExpectedHeat ? h.nextExpectedHeat.slice(0, 10) : ''),
      escapeCsvCell(h.status),
      escapeCsvCell(h.notes),
    ].join(','))
  })

  lines.push('')
  lines.push('--- BIRTH & LITTER DELIVERIES ---')
  lines.push([
    'Dam (Mother)',
    'Birth Date',
    'Total Born',
    'Born Alive',
    'Stillborn',
    'Males',
    'Females',
    'Veterinarian',
    'Delivery Notes',
  ].join(','))

  births.forEach((br) => {
    lines.push([
      escapeCsvCell(br.dam?.name || ''),
      escapeCsvCell(br.birthDate ? br.birthDate.slice(0, 10) : ''),
      escapeCsvCell(br.totalBorn),
      escapeCsvCell(br.bornAlive),
      escapeCsvCell(br.stillborn),
      escapeCsvCell(br.malesCount),
      escapeCsvCell(br.femalesCount),
      escapeCsvCell(br.veterinarianName),
      escapeCsvCell(br.deliveryNotes),
    ].join(','))
  })

  triggerDownload(lines.join('\r\n'), `safepaws_breeding_roster_${getTodayStr()}.csv`)
}
