# SafePaws AI Quick-Log Assistant

*   **Author:** SafePaws Engineering
*   **Status:** Approved
*   **Date:** 2026-10-30

--------------------------------------------------------------------------------

## Overview

The **SafePaws AI Quick-Log Assistant** is a multimodal clerical data-entry bridge designed for livestock farmers, kennel masters, and field animal handlers in Nigeria (e.g., Ibadan, Kaduna, Jos, Ogun, Abuja). Managing livestock corrals and dog kennels involves intense physical labor, often under bright sunlight, in noisy barns, and with soiled hands. The current multi-step web forms on `/dashboard/health` and `/dashboard/animals` create high data-entry friction, resulting in delayed, inaccurate, or omitted health records.

This feature enables handlers to submit operational records through three flexible field modalities:
1.  **Voice Note:** Short audio recording strictly capped at 30 seconds with client-side compression.
2.  **Freeform Text:** Rapid text snippet in natural Nigerian English, Pidgin, or agricultural shorthand.
3.  **Camera Snapshot:** Photo of handwritten pen-and-paper notes, clinic slips, or veterinarian receipts captured directly with a mobile camera.

Using Google Gemini 3.8 Flash (`@google/genai`), the system parses these multimodal inputs into structured, typed operational drafts for **Vaccinations** and **Treatments**. The AI acts exclusively as an unpersisted parser; records are only committed to the PostgreSQL database after explicit human verification in an editable confirmation modal.

--------------------------------------------------------------------------------

## The Problem

1.  **High Field Data-Entry Friction:** Livestock handlers and kennel attendants routinely perform vaccinations and deworming treatments in the field. Navigating multiple dropdowns, opening calendar date pickers, entering dosages, and selecting target animals on small mobile screens is impractical during active herd rounds.
2.  **Noisy Barns & Dirty Hands Limit Single Modalities:** In noisy livestock corrals, voice recording can suffer from acoustic interference; simultaneously, wet or soiled hands make touchscreen typing difficult. Handlers frequently jot quick notes on a paper pad or receive physical paper slips from visiting vets. Without camera snapshot ingestion, these paper records are left in pockets and lost.
3.  **Missing Operational Visibility:** Because manual logging is postponed until handlers return to an office, health events are frequently forgotten, leading to missed booster shots, duplicate treatments, or incomplete audit histories.
4.  **Regulatory & Accuracy Risks:** Agricultural data requires high fidelity (e.g., exact vaccine names, batch numbers, administration dates). An autonomous AI risks misattribution or hallucination, while providing prescriptive medical advice violates the Veterinary Council of Nigeria (VCN) Act.

The proposed solution provides a mobile-first floating interface that transcribes and structures voice notes, text snippets, and handwritten paper snapshots, presents an interactive review drawer with prominent missing-field indicators, and routes confirmed data through existing production API endpoints.

--------------------------------------------------------------------------------

## Goals

*   **G1: Tri-Modal Mobile Capture (Voice, Text, Image):** Provide a persistent mobile Floating Action Button (FAB) supporting:
    *   Voice recordings capped at 30 seconds (16kHz mono WebM/MP4, <100KB).
    *   Freeform text input.
    *   Camera snapshot of handwritten notes or receipts with client-side image compression (max 1600px width/height, JPEG 80%, <300KB) to ensure rapid uploads over rural 2G/3G connections.
*   **G2: Scoped Entity Extraction:** High-accuracy extraction strictly for `Vaccination` and `Treatment` event records, resolving animal identifiers against tenant-owned animals and standard Nigerian vaccine templates.
*   **G3: Group & Batch Logging:** Support multi-animal and group-level logging (e.g., *"Dewormed all goats in Pen B"*) by linking `AnimalGroup` records and generating a multi-animal selection checklist.
*   **G4: Mandatory Human Confirmation Gate:** Ensure the AI never writes directly to the database. All extracted entities must be rendered in an editable draft modal requiring explicit user confirmation.
*   **G5: Incomplete Field Reminders:** Display persistent visual warning badges on required fields that were missing or had low extraction confidence (common with handwritten paper slips), disabling the save action until the user verifies them.
*   **G6: Non-Prescriptive Legal Guardrails:** Enforce hard system prompt refusals (`REJECTED_PRESCRIPTION_REQUEST`) for any queries seeking medical diagnoses, treatment recommendations, or drug dosages, directing users to licensed veterinarians.
*   **G7: Quota Circuit Breaking & 70% Alert:** Implement per-handler daily quotas (e.g., 10 logs/day) to safeguard the free Google GenAI API tier (15 RPM / 1,500 RPD), presenting an on-screen warning banner at 70% quota usage and gracefully falling back to standard manual entry forms when quota is exhausted.

--------------------------------------------------------------------------------

## Non-Goals

*   **NG1: Direct Database Writes:** The AI will never autonomously insert, update, or delete records in PostgreSQL.
*   **NG2: Breeding and Heat Cycle Tracking (Phase 2):** Heat logs, natural service matings, artificial insemination, and gestation tracking are deferred to Phase 2 to prevent prompt bloat and date miscalculation.
*   **NG3: Veterinary Prescriptions & Diagnostics:** The assistant will not function as a medical chatbot, symptom checker, or drug dosage calculator.
*   **NG4: Offline Speech/OCR Execution:** On-device neural processing is out of scope. Audio, text, and images are processed server-side via the Gemini multimodal API.
*   **NG5: Automated Route Quote Calculations:** Transport pricing and logistics estimations for bookings remain completely separated from health logging.

--------------------------------------------------------------------------------

## Open Questions

*   **Q1: Audio Format Interoperability:** iOS Safari records audio in `audio/mp4` container formats, while Android Chromium records in `audio/webm`. We must verify that the `@google/genai` SDK accepts both MIME types directly in the inline audio parts without requiring server-side FFmpeg transcoding.
*   **Q2: Client-Side Image Resizing Library:** Should client-side image compression for handwritten snapshots use a lightweight HTML5 `<canvas>` utility or an established helper library like `browser-image-compression` to ensure mobile browser compatibility?
*   **Q3: Quota State Persistence:** Should the per-handler daily quota counter be tracked in a lightweight PostgreSQL table / column, encrypted session cookie, or in-memory cache on serverless Vercel instances?

--------------------------------------------------------------------------------

## Critical User Journeys (CUJs)

### CUJ 1: Single-Animal Vaccination Log via Voice
*   **Given**: A dog kennel handler is in a pen with a Boerboel named "Bella".
*   **When**: The handler taps the microphone FAB, records: *"Gave Bella her annual Rabisin booster today, cost was 5000 naira, Dr. Musa administered it"*, and stops the recording.
*   **Then**: The app uploads the 15-second audio chunk to `/api/ai/quick-log`. Within 2 seconds, the review modal opens pre-filled with:
    *   Target Animal: Bella (DOG)
    *   Record Type: Vaccination
    *   Vaccine Name: Rabisin (Rabies)
    *   Date Administered: Today's date (Africa/Lagos)
    *   Veterinarian: Dr. Musa
    *   Cost: ₦5,000
    The handler reviews the pre-filled fields, clicks **"Confirm & Save"**, and the record is created via `/api/health/vaccinations`.

### CUJ 2: Group Treatment Log via Text
*   **Given**: A goat farmer has 12 goats assigned to `AnimalGroup` "Pen B - Does".
*   **When**: The farmer opens the Quick-Log modal and types: *"Dewormed all goats in Pen B with 2ml Ivomate today"*.
*   **Then**: The app identifies the group "Pen B", resolves the 12 matching animals, and opens the draft modal displaying:
    *   Record Type: Treatment (`DEWORMING`)
    *   Title: Deworming with Ivomate (2ml)
    *   Date: Today's date
    *   Target Animals: 12 pre-checked chips for all animals in Pen B
    The farmer unchecks one doe that was separated earlier, clicks **"Confirm & Save Batch"**, and batch records are committed via `/api/health/batch`.

### CUJ 3: Handwritten Paper Note Snapshot via Camera
*   **Given**: A farm handler jots on a notepad while in the pen: *"Tag #402, 5ml Albendazole, 28/10/2026, Vet: Dr. Dayo"*.
*   **When**: The handler opens the Quick-Log assistant, selects the camera icon, snaps a photo of the notepad, and submits.
*   **Then**: The client compresses the image to 180KB and posts to `/api/ai/quick-log`. The Gemini multimodal vision parser extracts the data into a Treatment draft:
    *   Target Animal: Matched to Ear Tag #402
    *   Record Type: Treatment (`DEWORMING`)
    *   Title: Deworming (Albendazole 5ml)
    *   Date Performed: 2026-10-28
    *   Veterinarian: Dr. Dayo
    The handler verifies the extracted fields on screen and clicks **"Confirm & Save"**.

### CUJ 4: Prescription Query Refusal
*   **Given**: A handler has a sick animal exhibiting symptoms.
*   **When**: The handler records: *"My goat is coughing and has nasal discharge, what antibiotic should I inject?"*
*   **Then**: The system detects a prescriptive medical query. The modal does not generate a treatment draft. Instead, it displays an amber warning banner:
    *"SafePaws AI Quick-Log is a clerical recording tool and cannot diagnose illnesses or recommend medications. Please contact a licensed veterinarian for diagnosis and prescriptions."*
    A button is provided to open the local clinic directory.

### CUJ 5: 70% Quota Warning & Quota Exhaustion Fallback
*   **Given**: A handler is allocated 10 AI quick-logs per day and has completed 7 logs.
*   **When**: The handler opens the Quick-Log assistant for the 8th time.
*   **Then**: A blue warning banner appears at the top: *"You have used 70% of your daily AI quick-logs (3 logs remaining today)"*.
*   **When**: The handler subsequently reaches 10 logs and attempts an 11th log.
*   **Then**: The system displays a notice: *"Daily AI Quick-Log quota reached. Your notes have been transferred to the standard manual form."* The text input is automatically transferred into `/dashboard/health?tab=treatments`, ensuring zero data loss.

--------------------------------------------------------------------------------

## Technical Plan (Architecture)

### 1. High-Level System Architecture

The Quick-Log system operates as a stateless parsing intermediary between mobile client inputs and established SafePaws write APIs. It introduces zero new persistent entity tables for AI drafts.

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Mobile Web / PWA)"]
        UI["QuickLogFloatingButton & QuickLogModal"]
        InputChoice{"Input Modality"}
        UI --> InputChoice
        
        InputChoice -->|Voice| Rec["MediaRecorder (16kHz WebM/MP4, max 30s)"]
        InputChoice -->|Text| Txt["Textarea (Freeform Text)"]
        InputChoice -->|Camera| Cam["HTML5 Canvas Compressor (max 1600px, JPEG <300KB)"]
        
        Rec & Txt & Cam --> PostHandler["Multipart FormData Dispatch"]
    end

    subgraph API ["Next.js Serverless Route: POST /api/ai/quick-log"]
        PostHandler --> Auth["auth() Session Guard"]
        Auth --> QuotaCheck{"Daily Quota Check (Cache / DB)"}
        
        QuotaCheck -->|>= 10 Logs/Day| QuotaExhausted["HTTP 200: QUOTA_EXHAUSTED + Raw Payload"]
        QuotaCheck -->|< 10 Logs/Day| Context["Assemble Tenant Context\n(Animals, Groups, Vaccine Templates)"]
        
        Context --> GeminiCall["Gemini 3.8 Flash (@google/genai)\nSystem Prompt + Non-Prescriptive Filter"]
        
        GeminiCall --> ParseCheck{"Parse Result"}
        ParseCheck -->|Prescription Detected| Refusal["HTTP 200: REJECTED_PRESCRIPTION_REQUEST"]
        ParseCheck -->|Valid JSON| DraftOutput["HTTP 200: DRAFT_GENERATED + Structured Data"]
    end

    subgraph ReviewGate ["Client Confirmation Gate (Human-in-the-Loop)"]
        DraftOutput --> RenderModal["Populate Editable Draft Form"]
        RenderModal --> Validation{"Missing Required Fields?"}
        Validation -->|Yes| Highlight["Show Amber Warning Badges & Disable Save"]
        Validation -->|No| EnableSave["Enable 'Confirm & Save'"]
        
        EnableSave --> Commit{"User Action"}
        Commit -->|Cancel| Discard["Discard State (No DB Impact)"]
        Commit -->|Save Single| ProdSingle["POST /api/health/vaccinations OR /api/health/treatments"]
        Commit -->|Save Batch| ProdBatch["POST /api/health/batch"]
    end

    QuotaExhausted --> FallbackUI["Redirect Notes to Standard Form (/dashboard/health)"]
    Refusal --> ClinicUI["Show VCN Safety Notice + Veterinary Contacts"]
```

### 2. Backend Endpoint Specification

#### Route: `POST /api/ai/quick-log`
*   **Authentication:** Requires active Next.js Auth session (`auth()`).
*   **Request Format:** `multipart/form-data`
    *   `audio`: Optional File (`audio/webm`, `audio/mp4`, `audio/wav`, `audio/ogg`, max 2MB, duration <= 30s).
    *   `image`: Optional File (`image/jpeg`, `image/png`, `image/webp`, max 3MB).
    *   `text`: Optional String (max 1,000 characters).
    *   `contextAnimalId`: Optional String (if launched from an animal detail page).
*   **Quota Management:** 
    *   Each handler has a default ceiling of 10 requests per calendar day (anchored to `Africa/Lagos` midnight).
    *   A lightweight `UserAiUsage` table or cached counter tracks daily counts.
    *   Returns header: `x-daily-quota-remaining: <number>` and `x-daily-quota-limit: 10`.

#### Response Contract:
```typescript
export type QuickLogAction = 
  | 'DRAFT_GENERATED'
  | 'REJECTED_PRESCRIPTION_REQUEST'
  | 'QUOTA_EXHAUSTED'
  | 'UNRECOGNIZED_CONTENT';

export interface QuickLogResponse {
  success: boolean;
  action: QuickLogAction;
  recordType?: 'VACCINATION' | 'TREATMENT';
  isBatch?: boolean;
  quotaRemaining: number;
  quotaLimit: number;
  
  // Populated when action === 'DRAFT_GENERATED'
  matchedAnimal?: {
    id: string;
    name: string;
    species: string;
    earTagNumber?: string | null;
  } | null;
  matchedGroup?: {
    id: string;
    name: string;
    animals: Array<{ id: string; name: string; earTagNumber?: string | null }>;
  } | null;
  extractedData?: {
    // Vaccination Fields
    vaccineName?: string;
    templateId?: string | null;
    dateAdministered?: string; // YYYY-MM-DD
    nextDueDate?: string | null;
    batchNumber?: string | null;
    veterinarianName?: string | null;
    costNaira?: number | null;
    notes?: string | null;

    // Treatment Fields
    type?: 'DEWORMING' | 'SURGERY' | 'INJURY' | 'ILLNESS' | 'CHECKUP' | 'OTHER';
    title?: string;
    diagnosis?: string | null;
    treatmentGiven?: string | null;
    clinicName?: string | null;
    outcome?: string | null;
    datePerformed?: string; // YYYY-MM-DD
  };
  missingRequiredFields?: string[];
  rawTranscript?: string;
  refusalReason?: string;
}
```

### 3. Gemini Prompt Engineering & Safety Invariants

```typescript
// System instructions injected into @google/genai client
export function buildQuickLogPrompt(params: {
  animals: Array<{ id: string; name: string; tag?: string | null; species: string }>;
  groups: Array<{ id: string; name: string; count: number }>;
  templates: Array<{ id: string; name: string; species: string }>;
  todayDate: string; // YYYY-MM-DD in Africa/Lagos
}): string {
  return `You are the SafePaws Nigeria AI Quick-Log Assistant.
You convert farm voice notes, text notes, and handwritten veterinary receipts into structured JSON drafts.

TODAY'S DATE IN NIGERIA (Africa/Lagos): ${params.todayDate}
All relative dates ("today", "yesterday", "last Saturday") must be resolved strictly against this date.

USER'S CURRENT ANIMALS:
${JSON.stringify(params.animals)}

USER'S CURRENT ANIMAL GROUPS:
${JSON.stringify(params.groups)}

KNOWN VACCINE TEMPLATES:
${JSON.stringify(params.templates)}

NIGERIAN AGRICULTURAL & VETERINARY LEXICON:
- "ARV", "Anti-Rabies", "Rabisin", "Defensor" -> Standard Rabies Vaccine
- "DHLPP", "DHPP", "5-in-1", "6-in-1", "Vanguard", "Puppy DP" -> Canine Distemper / Parvo combo
- "PPR", "Kata vaccine" -> Peste des Petits Ruminants (Goat/Sheep)
- "Ivomate", "Ivermectin", "Albendazole" -> Treatment Type: DEWORMING
- "Oxytetracycline", "Oxytet LA", "Penstrep", "Alamycin" -> Treatment Type: ILLNESS (antibiotic clerical observation)

CRITICAL NON-PRESCRIPTIVE GUARDRAIL:
You are strictly a historical CLERICAL SCRIBE. You must NEVER diagnose illnesses, recommend drugs, or suggest dosages.
If the user asks: "What medicine should I give?", "What is the dosage for 10kg?", or "My dog is vomiting, what is wrong?":
You MUST respond with:
{
  "action": "REJECTED_PRESCRIPTION_REQUEST",
  "refusalReason": "SafePaws cannot diagnose medical conditions or recommend drug dosages. Please consult a licensed veterinarian."
}

OUTPUT RULES:
1. Determine if this is a VACCINATION or a TREATMENT.
2. If the user mentions a group name (e.g., "Pen B", "flock 1"), mark isBatch: true and match the group.
3. If an animal identifier is ambiguous or missing, leave matchedAnimal null and list "animalId" under missingRequiredFields.
4. Output valid JSON only.`;
}
```

### 4. Client UI & Component Architecture

1.  **`QuickLogFloatingButton.tsx`**:
    *   Rendered fixed at bottom-right (`bottom-6 right-6 z-40`) on `/dashboard/layout.tsx`.
    *   Pulsing green indicator when active; disabled state when daily quota is exhausted.
2.  **`QuickLogModal.tsx`**:
    *   **Tab 1: Input Stage**
        *   Voice recorder: Web Audio MediaRecorder with dynamic SVG waveform and 30s auto-stop timer.
        *   Text snippet: Multiline auto-expanding textarea.
        *   Camera snapshot: `<input type="file" accept="image/*" capture="environment">` with instant client-side downsampling via HTML5 `<canvas>`.
        *   **Quota Badge:** Displayed at top right (e.g., *"Quota: 4/10 used"*). A prominent yellow banner appears if usage is $\ge 70\%$ (*"7 of 10 daily quick-logs used"*).
    *   **Tab 2: Processing State**
        *   Animated spinner with realistic status message (*"Transcribing and matching animal tags..."*).
    *   **Tab 3: Editable Draft Review Drawer**
        *   Rendered as an interactive card. Every extracted field is an editable form input (`input`, `select`, `date`).
        *   **Missing Field Alerts:** If `vaccineName`, `dateAdministered`, or `animalId` are missing or flagged with low confidence, they render with an amber border and badge: `⚠️ Verification Required`.
        *   **Action Buttons:**
            *   `"Confirm & Save to Records"` (calls production endpoint; disabled until all required fields are validated).
            *   `"Discard"` (resets state without database writes).
            *   `"Edit Manually in Full Form"` (redirects to `/dashboard/health` with inputs populated).

--------------------------------------------------------------------------------

## Alternatives Considered

### Alternative 1: Multi-Service Pipeline (Whisper API + Vision API + Text LLM)
*   **Mechanism:** Route voice notes to OpenAI Whisper API for speech-to-text, images to Google Cloud Vision API for OCR, and the resulting plain text to a separate LLM for JSON extraction.
*   **Pros:** Uses specialized single-task models for transcription and OCR.
*   **Cons:** Introduces multiple external API credentials, increases per-operation costs, compounds network round-trip latency (exceeding 6 seconds total), and creates multiple failure surfaces.
*   **Reason for Rejection:** Gemini 3.8 Flash natively processes audio, vision, and text in a single multimodal call under the existing `@google/genai` dependency, delivering sub-2.5s response times at zero additional dependency cost.

### Alternative 2: Autonomous Background Ingestion (Auto-Save Without Review Gate)
*   **Mechanism:** Audio or camera snapshots are processed in the background and committed directly to the PostgreSQL database without opening a confirmation modal.
*   **Pros:** Zero-tap experience; handler speaks or snaps a photo and walks away.
*   **Cons:** Catastrophic failure mode for farm pedigree and health records. Background bleating, diesel tractor noise, heavy accents, or partially illegible handwriting will inevitably lead to misattributed ear tags, incorrect vaccine dosages, or duplicated treatments.
*   **Reason for Rejection:** Pedigree integrity and medical tracking cannot tolerate autonomous hallucinations. The mandatory editable review drawer guarantees human oversight with minimal friction.

### Alternative 3: Full Agricultural Scope in Phase 1 (Including Breeding, Heat, and Births)
*   **Mechanism:** Support all SafePaws Prisma event types (`HeatLog`, `BreedingRecord`, `BirthRecord`, `WeightLog`, `Vaccination`, `Treatment`) in the initial AI release.
*   **Pros:** Complete domain coverage across all dashboard modules on day one.
*   **Cons:** Inflates system prompt size with dozens of schema fields, risks inaccurate biological gestation projections, increases token latency, and scatters testing focus.
*   **Reason for Rejection:** Vaccinations and deworming treatments account for >80% of routine daily field actions. Phase 1 focuses exclusively on perfecting these high-frequency operations; breeding and heat cycles are scheduled for Phase 2.

### Alternative 4: Open Conversational Assistant / Chatbot
*   **Mechanism:** Embed a chat drawer allowing handlers to ask open-ended questions (e.g., *"What medicine should I give my coughing goat?"* or general advice).
*   **Pros:** Flexible interaction model familiar to users of consumer AI chatbots.
*   **Cons:** Violates the Veterinary Council of Nigeria (VCN) Act by dispensing medical diagnoses without a license, invites high liability if animals die after following advice, consumes excessive free-tier tokens, and distracts from operational logging.
*   **Reason for Rejection:** SafePaws is a management tool, not an unlicensed veterinary clinic. The system enforces strict non-prescriptive refusals for all diagnostic or drug queries.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Performance & Latency:**
    *   Voice recordings capped strictly at 30 seconds to keep audio payloads under 100KB.
    *   Client-side image compression downsamples camera snapshots to maximum 1600px dimension and JPEG 80% quality (<300KB) prior to upload.
    *   End-to-end processing latency must remain under 3.5 seconds on a 3G/4G connection.
*   **Security & Tenant Isolation:**
    *   Endpoint access requires valid user authentication via Next.js Auth (`auth()`).
    *   The tenant animal context injected into the Gemini prompt is strictly filtered by `userId === session.user.id`. Animal names or tags from other farms are never exposed across tenants.
*   **Reliability & Quota Circuit Breaking:**
    *   Daily quota capped at 10 quick-logs per handler per calendar day.
    *   Proactive warning banner triggered at 70% usage (3 logs remaining).
    *   When Google GenAI returns HTTP 429 (`RESOURCE_EXHAUSTED`), the route returns `QUOTA_EXHAUSTED` with the raw text/audio transcription, immediately pre-populating standard manual input fields so no user work is lost.
*   **Legal Compliance:**
    *   Automated rejection and safety notice displayed for any input requesting prescription drugs, veterinary diagnosis, or dosage advice.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. `prisma/schema.prisma` (Modify)
*   **Type / Scope:** Prisma Database Schema Configuration
*   **Proposed Changes:**
    *   Add tracking fields directly to the `User` model to persist per-handler daily AI quota usage:
        *   `dailyAiLogsUsed`: `Int @default(0)`
        *   `aiQuotaResetDate`: `DateTime @default(now())`
    *   Execute migration via: `npm run db:deploy` (or `npx prisma migrate dev --name add_user_ai_quota`).

#### 2. `src/lib/gemini.ts` (Modify)
*   **Type / Scope:** Core AI Client & Gemini Interactions API Utility
*   **Proposed Changes:**
    *   Define and export core interfaces:
        ```typescript
        export interface QuickLogInputParams {
          audioBase64?: string;
          audioMimeType?: string;
          imageBase64?: string;
          imageMimeType?: string;
          text?: string;
          contextAnimalId?: string;
          tenantContext: {
            animals: Array<{ id: string; name: string; species: string; earTagNumber?: string | null }>;
            groups: Array<{ id: string; name: string; count: number }>;
            templates: Array<{ id: string; vaccineName: string; species: string }>;
            todayDate: string;
          };
        }
        export type QuickLogResult = QuickLogResponse;
        ```
    *   Export new function `parseQuickLogWithGemini(params: QuickLogInputParams): Promise<QuickLogResult>`.
    *   Construct multimodal content parts aligned with the `@google/genai` Interactions API:
        ```typescript
        const parts: Array<{ type: 'audio' | 'image' | 'text'; data?: string; mime_type?: string; text?: string }> = [];
        if (params.audioBase64 && params.audioMimeType) {
          parts.push({ type: 'audio', data: params.audioBase64, mime_type: params.audioMimeType });
        }
        if (params.imageBase64 && params.imageMimeType) {
          parts.push({ type: 'image', data: params.imageBase64, mime_type: params.imageMimeType });
        }
        if (params.text) {
          parts.push({ type: 'text', text: params.text });
        }
        ```
    *   Configure `client.interactions.create` with `system_instruction: buildQuickLogPrompt(...)` and `response_format: { type: 'json_object' }`.
    *   Extract structured JSON using `extractJsonFromText` or `interaction.output_text`.

#### 3. `src/app/api/ai/quick-log/route.ts` (Create)
*   **Type / Scope:** Next.js Serverless Route Handler (`POST`)
*   **Proposed Changes:**
    *   Extract session using `auth()`. Return 401 if unauthorized.
    *   Check and evaluate lazy daily quota reset:
        *   Compare `user.aiQuotaResetDate` against current `Africa/Lagos` calendar date (`YYYY-MM-DD`).
        *   If the date has advanced, reset `dailyAiLogsUsed = 0` and update `aiQuotaResetDate = new Date()`.
        *   If `dailyAiLogsUsed >= 10`, return `HTTP 200` with `action: "QUOTA_EXHAUSTED"`, `quotaRemaining: 0`.
    *   Parse `formData`: extract `audio` File, `image` File, or `text` String. Convert files to base64.
    *   Query tenant context:
        *   Animals: `prisma.animal.findMany({ where: { userId, status: 'ACTIVE' }, select: { id: true, name: true, species: true, earTagNumber: true } })`
        *   Groups: `prisma.animalGroup.findMany({ where: { userId }, select: { id: true, name: true, _count: { select: { animals: true } } } })`
        *   Vaccine Templates: `prisma.vaccinationTemplate.findMany({ select: { id: true, vaccineName: true, species: true } })`
    *   Invoke `parseQuickLogWithGemini`.
    *   Only increment `dailyAiLogsUsed` via atomic update if `result.action === 'DRAFT_GENERATED'`:
        ```typescript
        await prisma.user.update({
          where: { id: session.user.id },
          data: { dailyAiLogsUsed: { increment: 1 } },
        });
        ```
    *   Return `QuickLogResponse`.

#### 4. `src/lib/audioCompression.ts` (Create)
*   **Type / Scope:** Client-Side Audio MediaRecorder Hook & Utility
*   **Proposed Changes:**
    *   Provide an encapsulated `useAudioRecorder()` hook that manages recording state (`isRecording`, `durationSeconds`, `error`).
    *   Enforce `audio/webm;codecs=opus` on Chromium/Android and `audio/mp4` on Safari/iOS.
    *   Properly tear down and release `MediaStream` hardware tracks (`stream.getTracks().forEach(t => t.stop())`) upon recording completion, cancellation, or component unmount to prevent persistent microphone indicators.
    *   Auto-stop recording cleanly at 30 seconds.

#### 5. `src/lib/imageCompression.ts` (Create)
*   **Type / Scope:** Client-Side Image Resizing Utility
*   **Proposed Changes:**
    *   Provide `compressImage(file: File, maxDimension = 1600, quality = 0.8): Promise<Blob>` using an offscreen HTML5 `<canvas>`.
    *   Downsample high-resolution phone camera photos to max 1600px width/height and JPEG 80% quality, reducing file size below 300KB before network upload.

#### 6. `src/components/dashboard/QuickLogFloatingButton.tsx` (Create)
*   **Type / Scope:** Client UI Component (Floating Action Button)
*   **Proposed Changes:**
    *   Positioned at `fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40` to ensure 16px of vertical clearance above `BottomNav` on mobile viewports.
    *   Render microphone icon with subtle pulse animation when idle.
    *   On click, opens `QuickLogModal`.

#### 7. `src/components/dashboard/QuickLogModal.tsx` (Create)
*   **Type / Scope:** Client UI Component (Tri-Modal Drawer/Modal)
*   **Proposed Changes:**
    *   Three-tab input selector (Voice, Text, Camera) with 70% proactive warning banner when `quotaRemaining <= 3`.
    *   Render editable draft confirmation form with color-coded missing field alerts.
    *   Downstream API payload mapping:
        *   Single records: Map to `/api/health/vaccinations` or `/api/health/treatments`.
        *   Batch records: Map `recordType` to `action: 'VACCINATION' | 'TREATMENT'` and pass `animalIds: string[]` or `groupId: string` to `/api/health/batch`.
    *   Implement `AbortController` to abort in-flight API requests if the modal is dismissed.

#### 8. `src/app/(dashboard)/layout.tsx` & `src/components/dashboard/DashboardShell.tsx` (Modify)
*   **Type / Scope:** Dashboard Shell Layout
*   **Proposed Changes:**
    *   Mount `<QuickLogFloatingButton />` globally within `DashboardShell.tsx` to provide universal access across all dashboard routes without route collisions.

#### 9. `README.md` & `.env.example` (Modify)
*   **Type / Scope:** Project Configuration & Documentation
*   **Proposed Changes:**
    *   Document the AI Quick-Log Assistant under Product Scope in `README.md`.
    *   Ensure `GEMINI_API_KEY` is documented in `.env.example` and `README.md`.

--------------------------------------------------------------------------------

## Verification Plan

### 1. Build & Static Analysis
*   Execute `npm run build` to confirm zero TypeScript compilation errors or route handler signature mismatches.
*   Execute `npm run lint` to enforce ESLint standards and verify clean imports.

### 2. Tri-Modal API Verification (`/api/ai/quick-log`)
*   **Text Ingestion:** Send `multipart/form-data` with `"Bingo got 5-in-1 booster today at clinic"`; assert 200 response with `recordType: "VACCINATION"`, `matchedAnimal.name: "Bingo"`.
*   **Audio Ingestion:** Upload 15-second WebM audio file of Nigerian English speech; assert successful transcription and extraction.
*   **Camera Snapshot Ingestion:** Upload photo of handwritten notepad reading *"Tag #402, 5ml Albendazole, Vet: Dr. Dayo"*; assert `recordType: "TREATMENT"`, `type: "DEWORMING"`, `matchedAnimal.earTagNumber: "402"`.

### 3. Batch / Group Operations Verification
*   Send request with: `"Dewormed all goats in Pen B with Ivomate today"`.
*   Assert response contains `isBatch: true`, `matchedGroup` populated with animal members, and `missingRequiredFields` empty.
*   Confirm client modal maps `recordType` to `action: 'TREATMENT'` when dispatching to `/api/health/batch`.

### 4. Safety Guardrail & Refusal Verification
*   Send text input: `"My goat is coughing, what medicine should I inject?"`.
*   Assert response contains `action: "REJECTED_PRESCRIPTION_REQUEST"`, `success: false`, and refusal disclaimer text.
*   Assert no database changes or drafts are created.

### 5. Quota Circuit Breaker & 70% Warning Verification
*   Simulate user with 7 completed logs; verify frontend receives `quotaRemaining: 3` and renders the yellow 70% warning banner.
*   Simulate user with 10 completed logs; verify 11th request returns `QUOTA_EXHAUSTED` and the client UI automatically transfers the raw input into standard `/dashboard/health` manual fields.
*   Simulate upstream Google GenAI 429 error; verify route catches error and returns graceful fallback payload rather than 500 crash.

--------------------------------------------------------------------------------

*Drafted with EGM*
