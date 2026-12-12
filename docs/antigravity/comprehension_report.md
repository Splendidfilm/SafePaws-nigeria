# Stage 6: Comprehension Test Report

* **Target:** `docs/designs/ai_quick_log_assistant.md`
  * **FeatureRange:** Lines 1–352
  * **DetailedRange:** Lines 353–378
* **Reviewer:** `egm-comprehension` (Naive Reader Persona)
* **Standard Applied:** Zero Assumed Institutional Knowledge / Self-Containment Audit

---

## High-Level Intent & Problem Understanding

### What this proposes
The document proposes an AI-assisted clerical Quick-Log Assistant for SafePaws Nigeria that allows livestock and kennel handlers to record routine health events (vaccinations and treatments) using 30-second voice notes, freeform text, or mobile camera snapshots of handwritten notes and clinic receipts. Leveraging Google Gemini 3.8 Flash via `@google/genai`, the tool parses these multimodal inputs into structured JSON drafts without saving directly to the database. Handlers review and verify the pre-filled records in an editable modal drawer with missing-field alerts before committing data through existing production health APIs. The system strictly refuses prescriptive veterinary or diagnostic queries and enforces a 10-log daily quota per handler with a 70% proactive warning banner.

### How the existing system works, per this document
According to the document, SafePaws currently requires handlers to record animal health events through multi-step web forms on `/dashboard/health` and `/dashboard/animals` involving dropdown selections, date pickers, dosage inputs, and animal pickers. In real-world Nigerian livestock and kennel conditions—characterized by noisy corrals, bright sunlight, and wet or soiled hands—operating these granular mobile forms is impractical during active herd rounds. As a result, handlers either jot quick notes on paper slips that get misplaced or postpone logging until returning to an office, leading to forgotten records, missed vaccination boosters, duplicate treatments, and regulatory non-compliance.

---

## Detailed Execution & Scope Understanding

### What the detailed implementation proposes
The detailed implementation plan (lines 353-378) proposes modifying `prisma/schema.prisma` to track per-handler daily AI quota usage by adding `dailyAiLogsUsed` and `aiQuotaResetDate` fields to the `User` model (or an alternative `AiLogUsage` table). It updates `src/lib/gemini.ts` with a `parseQuickLogWithGemini` function that processes inline audio, image, or text payloads alongside tenant animal context and vaccine templates, enforcing non-prescriptive guardrails and JSON extraction. Additionally, it creates `src/app/api/ai/quick-log/route.ts` as an authenticated Next.js serverless route handler that enforces the 10-log daily quota anchored to Africa/Lagos midnight, parses multipart form data, fetches active tenant animals and groups from Prisma, and dispatches the payload to Gemini.

### Assumptions and technical integration points
The implementation assumes that user authentication is provided by Next.js Auth via `auth()`, and that tenant data isolation is maintained by scoping Prisma queries to the authenticated session's user ID. It assumes existing database models for `User`, `Animal`, and `AnimalGroup`, along with an existing JSON parsing helper `extractJsonFromText`. Furthermore, it assumes that quota state can be checked and updated synchronously on the `User` record during API request handling, with successful parsing triggering an increment of `dailyAiLogsUsed`.

---

## Categorized Findings & Discrepancies

### 🔴 Blockers

#### 1. Missing Confidence Scoring Mechanism in Data Contract and Prompt
* **Affected Scope:** Goals G5 (L41–43), Response Contract (L189–233), System Prompt (L239–281), UI Architecture (L299), Implementation Plan Item 3 (L382).
* **Discrepancy:** The specification mandates displaying warning badges and disabling saves when fields have "low extraction confidence" (G5, L299), and promises that `route.ts` returns confidence scores (L382). However, `QuickLogResponse` defines no confidence metrics, and `buildQuickLogPrompt` never instructs Gemini to evaluate or output field confidence levels.
* **Rationale & Recommendation:** A developer cannot build the confidence alert mechanism because the interface and prompt omit it entirely. Either add a concrete confidence structure (e.g. `confidence: 'HIGH' | 'LOW'` per extracted field) or define confidence strictly via deterministic heuristics (e.g. required field missing or empty).

#### 2. Impossible Quota Fallback Promise for Audio and Image Inputs
* **Affected Scope:** Goals G7 (L44–45), CUJ 5 (L112–114), Architecture Diagram (L140–142, L163), Non-Functional Requirements (L347).
* **Discrepancy:** The document states that when a handler exceeds their 10-log daily quota, requests are blocked from calling Gemini, yet the system returns `QUOTA_EXHAUSTED` with the "raw audio/image transcription" pre-filling `/dashboard/health`. Because on-device speech/OCR processing is explicitly excluded (Non-Goal NG4), it is technically impossible to return transcribed text for audio or photos without calling the AI API.
* **Rationale & Recommendation:** Clarify that when quota is exhausted, pre-filling manual forms is only possible for typed text snippets. For voice and photo uploads, the system must notify the handler that the AI quota is exhausted and offer to record manually, rather than claiming to pre-populate transcribed audio without an LLM.

---

### 🟡 Major Issues

#### 3. Undefined Quota Reset Mechanics, Concurrency, and Refusal Accounting
* **Affected Scope:** Open Question Q3 (L62–63), Backend Endpoint Specification (L176–180), Implementation Plan Items 1 & 3 (`schema.prisma` L357–364, `route.ts` L377, L381).
* **Discrepancy:** The document specifies a 10-log daily quota anchored to `Africa/Lagos` midnight, but leaves critical runtime rules undefined:
  1. Does `route.ts` perform lazy resets on incoming requests (checking if the current Lagos date exceeds `aiQuotaResetDate`), or is a background cron job required?
  2. Does a rejected prescription query or empty audio recording count against the 10 daily logs?
  3. How are concurrent requests handled without atomic increments?
* **Recommendation:** Explicitly specify lazy date comparison in `route.ts`, state that only successful parsing increments the count, and use atomic Prisma updates (`increment: 1`). (Or adopt the Stage 5 recommendation to handle rate-limiting without database mutations).

#### 4. Omission of Vaccine Template Sourcing and Group Member Resolution in Route Handler
* **Affected Scope:** Architecture (L142), Prompt Builder (L242, L257–258), Target File 3 (`route.ts`, L379–380).
* **Discrepancy:**
  1. `buildQuickLogPrompt` requires a list of vaccine templates, but `route.ts` only mentions querying animals and groups. Where templates originate (database model vs. static file) is omitted.
  2. The prompt receives only `{ id, name, count }` for groups, but the output `QuickLogResponse.matchedGroup` requires a full list of animal members. The implementation plan never specifies querying animals belonging to the group.
* **Recommendation:** Add explicit query instructions in `route.ts` to fetch templates from `prisma.vaccinationTemplate` and fetch child animal records for matched `AnimalGroup` entries.

#### 5. Missing Request Contracts for Downstream Production Health Endpoints
* **Affected Scope:** CUJ 1 (L78), CUJ 2 (L88), Architecture (L159–160), UI Architecture (L301, L418).
* **Discrepancy:** The draft modal is stated to dispatch directly to `/api/health/vaccinations`, `/api/health/treatments`, and `/api/health/batch`. However, their payload schemas, parameter names, and whether `/api/health/batch` actually exists in the repository are completely unspecified.
* **Recommendation:** Document the exact payload schemas expected by these endpoints and verify whether `/api/health/batch` exists or needs to be authored.

---

### 🟢 Nits

#### 6. Unresolved Schema Ambiguity (`User` vs `AiLogUsage`)
* **Affected Scope:** Target File 1 (`prisma/schema.prisma`, L363–364).
* **Discrepancy:** Implementation plan leaves an open question whether to add fields to `User` or create a new `AiLogUsage` table.
* **Recommendation:** State a single definitive implementation decision.

#### 7. Undefined Helper Function `extractJsonFromText`
* **Affected Scope:** Target File 2 (`src/lib/gemini.ts`, L371).
* **Discrepancy:** The plan references `extractJsonFromText` without clarifying that it is an existing helper in `src/lib/gemini.ts`.
* **Recommendation:** Clarify that this is an existing function in `src/lib/gemini.ts` being reused.

#### 8. Modality Exclusivity Ambiguity
* **Affected Scope:** Endpoint Specification (L171–174), Component Architecture (L290–294, L408–411).
* **Discrepancy:** The API accepts audio, image, and text simultaneously in `multipart/form-data`, but the UI tabs imply mutual exclusivity.
* **Recommendation:** Clarify whether the API rejects requests containing multiple modalities or defines a precedence order.
