import { GoogleGenAI } from '@google/genai'

let geminiClient: GoogleGenAI | null = null

export function getGeminiClient(): GoogleGenAI {
  if (geminiClient) return geminiClient

  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.Google_API_KEY_safepaws ||
    process.env.GOOGLE_API_KEY

  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured. Please set GEMINI_API_KEY or Google_API_KEY_safepaws in your environment variables.'
    )
  }

  geminiClient = new GoogleGenAI({ apiKey })
  return geminiClient
}

export interface ExtractedVaccineItem {
  vaccineName: string
  normalizedTemplateName?: string | null
  targetDisease?: string | null
  dateAdministered?: string | null // YYYY-MM-DD
  nextDueDate?: string | null // YYYY-MM-DD
  batchNumber?: string | null
  veterinarianName?: string | null
  clinicName?: string | null
  notes?: string | null
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'
}

export interface CardScanResult {
  animalName?: string | null
  species?: string | null
  breed?: string | null
  vaccinations: ExtractedVaccineItem[]
  rawNotes?: string | null
}

/**
 * Extracts and cleans JSON from a model response that might be enclosed in markdown code fences.
 */
export function extractJsonFromText<T>(text: string | null | undefined): T | null {
  if (!text) return null
  try {
    const trimmed = text.trim()
    // Check for markdown code blocks ```json ... ``` or ``` ... ```
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
    const jsonStr = match ? match[1].trim() : trimmed
    return JSON.parse(jsonStr) as T
  } catch (err) {
    console.error('Failed to parse Gemini JSON output:', err, 'Raw text was:', text)
    return null
  }
}

/**
 * Prompt builder with Nigerian veterinary context and template normalization.
 */
export async function analyzeVetCardWithGemini(params: {
  imageBase64: string
  mimeType: string
  speciesHint?: string
  knownTemplates?: { id: string; vaccineName: string; intervalMonths?: number | null; isCore: boolean }[]
}): Promise<CardScanResult | null> {
  const client = getGeminiClient()

  const templatesList = params.knownTemplates && params.knownTemplates.length > 0
    ? params.knownTemplates.map((t) => `- "${t.vaccineName}" (Interval: ${t.intervalMonths ?? 'annual'} mos)`).join('\n')
    : 'Standard rabies, 5-in-1 / DHLPP, PPR, Newcastle (NDV), Gumboro, Deworming'

  const prompt = `You are an expert veterinary assistant in Nigeria analyzing a handwritten or printed pet vaccination card, clinic slip, or veterinary health booklet.

TASK:
Examine the image carefully and extract all vaccination and deworming records.

NIGERIAN VETERINARY CONTEXT & COMMON ABBREVIATIONS:
- "ARV", "Anti-Rabies", "Rabisin", "Defensor" -> Standard Rabies Vaccine
- "DHLPP", "DHPP", "5-in-1", "6-in-1", "Hexadog", "Vanguard", "Puppy DP", "Parvo" -> Canine Distemper Combo / Parvovirus
- "FVRCP", "3-in-1 (Cat)", "Felocell" -> Feline Core Combo
- "PPR", "Kata vaccine" -> Peste des Petits Ruminants (Goat/Sheep)
- "Lasota", "NDV", "Komarov", "Gumboro (IBD)", "Fowl Pox" -> Poultry Vaccines
- "Ivomate", "Ivermectin", "Albendazole" -> Deworming / Parasite treatment

KNOWN VACCINATION TEMPLATES FOR THIS SPECIES (${params.speciesHint || 'ANIMAL'}):
${templatesList}

OUTPUT REQUIREMENTS:
Return ONLY a valid JSON object matching this schema without any conversational text:
{
  "animalName": string or null (if visible on card),
  "species": string or null,
  "breed": string or null,
  "vaccinations": [
    {
      "vaccineName": string (the exact or recognized vaccine name),
      "normalizedTemplateName": string or null (the best matching name from the known templates list, or null if custom),
      "targetDisease": string or null,
      "dateAdministered": "YYYY-MM-DD" or null (parse dates like 12/04/2025 or 12-Apr-2025 to YYYY-MM-DD),
      "nextDueDate": "YYYY-MM-DD" or null (if specified on card or inferred from booster note),
      "batchNumber": string or null (vaccine batch/lot if visible),
      "veterinarianName": string or null (doctor signature or name),
      "clinicName": string or null (clinic stamp or letterhead),
      "notes": string or null,
      "confidence": "HIGH" | "MEDIUM" | "LOW"
    }
  ],
  "rawNotes": string or null (any other medical notes, e.g. weight, surgeries, or observations found on card)
}

If any date is partially legible, do your best to infer the correct year/month based on the context of other dates.
If no vaccinations are found, return "vaccinations": [].`

  const interaction = await client.interactions.create({
    model: 'gemini-3.8-flash',
    input: [
      {
        type: 'text',
        text: prompt,
      },
      {
        type: 'image',
        data: params.imageBase64,
        mime_type: params.mimeType,
      },
    ],
  })

  return extractJsonFromText<CardScanResult>(interaction.output_text)
}

/**
 * Seasonal Care Advice Generator
 */
export async function generateSeasonalAdviceWithGemini(params: {
  species: string
  breed?: string | null
  ageMonths?: number | null
  weightKg?: number | null
  region?: string // e.g. "Lagos, Nigeria" or "Northern Nigeria"
}): Promise<{
  headline: string
  currentSeason: string
  seasonalAlerts: string[]
  nutritionTips: string[]
  preventativeCare: string[]
  warningSigns: string[]
} | null> {
  const client = getGeminiClient()

  // Determine current Nigerian season
  const month = new Date().getMonth() + 1 // 1-12
  let season = 'Dry / Warm Season'
  if (month >= 11 || month <= 2) {
    season = 'Harmattan Season (Dry, Dusty, Cold Nights)'
  } else if (month >= 4 && month <= 10) {
    season = 'Rainy Season (High Humidity, Vector & Parasite Surge)'
  } else {
    season = 'Hot Pre-Rains Season (Peak Heat & Dehydration Risk)'
  }

  const prompt = `You are a certified veterinary advisor specialized in Nigerian climates, livestock management, and companion animal care.

ANIMAL PROFILE:
- Species: ${params.species}
- Breed: ${params.breed || 'Indigenous / Cross'}
- Age: ${params.ageMonths ? `${params.ageMonths} months old` : 'Adult'}
- Weight: ${params.weightKg ? `${params.weightKg} kg` : 'Standard'}
- Location: ${params.region || 'Nigeria'}
- Current Season: ${season}

TASK:
Generate actionable, practical health and husbandry advice specific to this animal living in Nigeria right now during ${season}.
Address local challenges like heat stress, Harmattan dust/cough, tick-borne diseases (Babesiosis/Anaplasmosis in wet season), feed conservation, and water sanitation.

OUTPUT FORMAT:
Return ONLY valid JSON matching this schema:
{
  "headline": string (engaging, 1 sentence summary),
  "currentSeason": "${season}",
  "seasonalAlerts": [string, string],
  "nutritionTips": [string, string],
  "preventativeCare": [string, string],
  "warningSigns": [string, string]
}`

  const interaction = await client.interactions.create({
    model: 'gemini-3.8-flash',
    input: prompt,
  })

  return extractJsonFromText(interaction.output_text)
}

export type QuickLogAction =
  | 'DRAFT_GENERATED'
  | 'REJECTED_PRESCRIPTION_REQUEST'
  | 'QUOTA_EXHAUSTED'
  | 'UNRECOGNIZED_CONTENT'

export interface QuickLogResponse {
  success: boolean
  action: QuickLogAction
  recordType?: 'VACCINATION' | 'TREATMENT'
  isBatch?: boolean
  quotaRemaining?: number
  quotaLimit?: number
  matchedAnimal?: {
    id: string
    name: string
    species: string
    earTagNumber?: string | null
  } | null
  matchedAnimals?: Array<{
    id: string
    name: string
    species: string
    earTagNumber?: string | null
  }>
  matchedGroup?: {
    id: string
    name: string
    animals: Array<{ id: string; name: string; earTagNumber?: string | null }>
  } | null
  extractedData?: {
    // Shared Fields
    veterinarianName?: string | null
    costNaira?: number | null
    notes?: string | null

    // Vaccination Specific
    vaccineName?: string
    templateId?: string | null
    dateAdministered?: string
    nextDueDate?: string | null
    batchNumber?: string | null

    // Treatment Specific
    type?: 'DEWORMING' | 'SURGERY' | 'INJURY' | 'ILLNESS' | 'CHECKUP' | 'OTHER'
    title?: string
    diagnosis?: string | null
    treatmentGiven?: string | null
    clinicName?: string | null
    outcome?: string | null
    datePerformed?: string
  }
  missingRequiredFields?: string[]
  rawTranscript?: string
  refusalReason?: string
  prescriptiveWarning?: string
}

export interface QuickLogInputParams {
  audioBase64?: string
  audioMimeType?: string
  imageBase64?: string
  imageMimeType?: string
  text?: string
  contextAnimalId?: string
  tenantContext: {
    animals: Array<{ id: string; name: string; species: string; earTagNumber?: string | null }>
    groups: Array<{ id: string; name: string; count: number; animalIds?: string[] }>
    templates: Array<{ id: string; vaccineName: string; species: string }>
    todayDate: string
  }
}

export type QuickLogResult = QuickLogResponse

export function buildQuickLogPrompt(params: QuickLogInputParams['tenantContext']): string {
  return `You are the SafePaws Nigeria AI Quick-Log Assistant.
Your task is to parse agricultural farm voice notes, rapid text notes, or veterinary paper receipts into structured operational event drafts.

TODAY'S DATE IN NIGERIA (Africa/Lagos): ${params.todayDate}
Resolve all relative dates ("today", "yesterday", "last Friday") strictly against this date. Output dates formatted as YYYY-MM-DD.

TENANT ANIMAL CONTEXT:
${JSON.stringify(params.animals.slice(0, 50))}

TENANT GROUPS:
${JSON.stringify(params.groups)}

KNOWN VACCINE TEMPLATES:
${JSON.stringify(params.templates.map(t => ({ id: t.id, name: t.vaccineName, species: t.species })))}

NIGERIAN AGRICULTURAL & VETERINARY LEXICON:
- "ARV", "Anti-Rabies", "Rabisin", "Defensor" -> Standard Rabies Vaccine
- "DHLPP", "DHPP", "5-in-1", "6-in-1", "Vanguard", "Puppy DP" -> Canine Distemper / Parvo combo
- "PPR", "Kata vaccine" -> Peste des Petits Ruminants (Goat/Sheep)
- "Ivomate", "Ivermectin", "Albendazole" -> Treatment Type: DEWORMING
- "Oxytetracycline", "Oxytet LA", "Penstrep", "Alamycin" -> Treatment Type: ILLNESS (clerical recording of administered antibiotic)
- "Gumboro", "Lasota", "NDV", "Komarov" -> Poultry Core Vaccines

CRITICAL NON-PRESCRIPTIVE GUARDRAILS:
You are purely a clerical recorder of PAST events. You must NEVER diagnose illnesses or recommend prescription medication dosages.
1. If the input is EXCLUSIVELY asking for medical advice, drug prescriptions, or dosage calculations (e.g. "what should I give for fever?", "how many ml of Ivomate?"):
   Return:
   {
     "action": "REJECTED_PRESCRIPTION_REQUEST",
     "refusalReason": "SafePaws is a clerical recording tool and cannot diagnose illnesses or prescribe medication dosages. Please consult a licensed veterinarian."
   }
2. If the input contains BOTH a past event AND a medical query (e.g. "Gave Bella 5ml Albendazole today, but she is still coughing, what antibiotic can I give?"):
   Extract the past event ("Gave Bella 5ml Albendazole today"), set "action": "DRAFT_GENERATED", and populate:
   "prescriptiveWarning": "SafePaws cannot prescribe medication for coughing. Please consult a veterinarian."

OUTPUT REQUIREMENTS:
Return ONLY valid JSON matching this schema:
{
  "action": "DRAFT_GENERATED" | "REJECTED_PRESCRIPTION_REQUEST" | "UNRECOGNIZED_CONTENT",
  "recordType": "VACCINATION" | "TREATMENT",
  "isBatch": boolean,
  "matchedAnimal": { "id": string, "name": string, "species": string, "earTagNumber": string | null } | null,
  "matchedAnimals": [ { "id": string, "name": string, "species": string, "earTagNumber": string | null } ],
  "matchedGroup": { "id": string, "name": string } | null,
  "extractedData": {
    "veterinarianName": string | null,
    "costNaira": number | null,
    "notes": string | null,
    "vaccineName": string | null,
    "templateId": string | null,
    "dateAdministered": string | null,
    "nextDueDate": string | null,
    "batchNumber": string | null,
    "type": "DEWORMING" | "SURGERY" | "INJURY" | "ILLNESS" | "CHECKUP" | "OTHER" | null,
    "title": string | null,
    "diagnosis": string | null,
    "treatmentGiven": string | null,
    "clinicName": string | null,
    "outcome": string | null,
    "datePerformed": string | null
  },
  "missingRequiredFields": string[],
  "refusalReason": string | null,
  "prescriptiveWarning": string | null
}
If animal or vaccine cannot be identified, leave them null and add the key to missingRequiredFields.`
}

export async function parseQuickLogWithGemini(params: QuickLogInputParams): Promise<QuickLogResult> {
  const client = getGeminiClient()
  const prompt = buildQuickLogPrompt(params.tenantContext)

  type InputPart =
    | { type: 'text'; text: string }
    | { type: 'audio'; data: string; mime_type: string }
    | { type: 'image'; data: string; mime_type: string }

  const inputParts: InputPart[] = [{ type: 'text', text: prompt }]

  if (params.text) {
    inputParts.push({
      type: 'text',
      text: `USER TEXT NOTE TO PARSE:\n"""\n${params.text}\n"""`,
    })
  }

  if (params.audioBase64 && params.audioMimeType) {
    inputParts.push({
      type: 'audio',
      data: params.audioBase64,
      mime_type: params.audioMimeType,
    })
  }

  if (params.imageBase64 && params.imageMimeType) {
    inputParts.push({
      type: 'image',
      data: params.imageBase64,
      mime_type: params.imageMimeType,
    })
  }

  try {
    const interaction = await client.interactions.create({
      model: 'gemini-3.8-flash',
      input: inputParts,
    })

    const parsed = extractJsonFromText<QuickLogResponse>(interaction.output_text)
    if (!parsed) {
      return {
        success: false,
        action: 'UNRECOGNIZED_CONTENT',
        rawTranscript: interaction.output_text || '',
      }
    }

    return {
      success: parsed.action === 'DRAFT_GENERATED',
      ...parsed,
      rawTranscript: interaction.output_text,
    }
  } catch (error: any) {
    console.error('Error parsing quick-log with Gemini:', error)
    if (error?.status === 429 || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      return {
        success: false,
        action: 'QUOTA_EXHAUSTED',
        refusalReason: 'Daily AI Assistant quota reached. Please log your record manually.',
      }
    }
    throw error
  }
}
