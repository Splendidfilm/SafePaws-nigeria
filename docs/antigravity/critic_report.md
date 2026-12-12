# Stage 7: Critic Review Report

* **Target:** `docs/designs/ai_quick_log_assistant.md` (Lines 1 to 352 - FeatureRange)
* **Mode:** REVIEW
* **Reviewers:** `egm-design`, `egm-structural`, `egm-style` (synthesized via `egm-synthesizer`)

---

## Reviewer Status

| Reviewer | Status | Scope / Focus |
| :--- | :--- | :--- |
| `egm-design` | completed | Interaction design, UX ergonomics, state machines, edge cases, failure states, network instability, operational safety |
| `egm-structural` | completed | Structural integrity, symmetry, heading hierarchy, document completeness, schema alignment |
| `egm-style` | completed | Promotional fluff, plain-English standard, buzzwords, banned promotional adjectives/adverbs, technical precision |

---

## Executive Summary of Findings

* 🔴 **Blockers:** 1
* 🟡 **Major Issues:** 8
* 🟢 **Nits:** 5
* **Total Deduplicated Findings:** 14

---

## Prioritized Findings

### 🔴 Blockers

#### 1. Contradictory Fallback on 429 Quota Exhaustion for Audio and Image Inputs
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Lines 112–114 (CUJ 5) and Lines 347–348 (Reliability & Quota Circuit Breaking)
* **Discrepancy:** The document states that when Google GenAI returns HTTP 429 (`RESOURCE_EXHAUSTED`), the route returns `QUOTA_EXHAUSTED` "with the raw text/audio transcription, immediately pre-populating standard manual input fields so no user work is lost." However, when Google GenAI returns 429, speech-to-text or OCR processing never executed. NG4 explicitly excluded local/offline neural execution, and Alternative 1 excluded secondary transcription services. The server possesses no transcription for audio files or image snapshots; attempting to pre-populate manual fields with non-existent transcripts will cause client crashes or silent data loss.
* **Rationale & Recommendation:** Differentiate the fallback strategy by input modality. For plain text inputs, transfer the raw text string directly to the manual form. For audio recordings and camera snapshots, cache the raw media Blob in client storage (IndexedDB/sessionStorage) and display an actionable alert: *"AI quota exhausted. Your audio/photo is saved locally. Tap to attach directly to manual record or retry later."*

---

### 🟡 Major Issues

#### 2. Treatment Schema Omits `veterinarianName` and `costNaira`
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Lines 209–228 (`extractedData` TypeScript contract) and Line 98 (CUJ 3)
* **Discrepancy:** In `extractedData`, `veterinarianName` and `costNaira` are declared solely under `// Vaccination Fields` and omitted from `// Treatment Fields`. However, CUJ 3 explicitly specifies extracting `Veterinarian: Dr. Dayo` for a `DEWORMING` Treatment. Furthermore, veterinary treatments routinely involve attending veterinarians and financial costs.
* **Rationale & Recommendation:** Elevate `veterinarianName?: string | null;` and `costNaira?: number | null;` to top-level common fields within `extractedData` so they apply symmetrically to both `Vaccination` and `Treatment` payloads.

#### 3. Unbounded Tenant Inventory Injection in Gemini System Prompt
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Lines 239–258 (`buildQuickLogPrompt`)
* **Discrepancy:** The backend serializes the tenant's complete animal inventory directly into every Gemini request prompt: `USER'S CURRENT ANIMALS: ${JSON.stringify(params.animals)}`. For commercial livestock herds or large kennels with hundreds of animals, this design causes extreme token bloat, exceeds the free-tier rate limits, and violates the sub-3.5s latency requirement.
* **Rationale & Recommendation:** Add an explicit constraint and pre-filtering mechanism. Limit injected animals to an active recent cohort (e.g., top 50 recently updated animals or matching groups), or perform lightweight text matching on the server before prompt generation.

#### 4. Missing Hardware Permission Denied and Device Failure States
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Lines 35–38 (G1), Lines 128–133 (System Architecture), and Lines 290–294 (Modal Tabs)
* **Discrepancy:** The design details ideal recording and camera capture paths but specifies no state machine or UX handling for browser permission denials (`NotAllowedError` for microphone/camera access), missing hardware, or media recording interruptions.
* **Rationale & Recommendation:** Define explicit client UI states for `PERMISSION_DENIED` and `MEDIA_DEVICE_UNAVAILABLE`. When microphone or camera access is blocked, render an inline explanation with instructions to enable browser permissions while defaulting the interface to the text input tab.

#### 5. Inability to Handle Ad-Hoc Multi-Animal Lists (Non-Group Batching)
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Lines 198–208 (`QuickLogResponse` Schema) and Lines 80–89 (CUJ 2)
* **Discrepancy:** The response contract models multi-animal operations solely via pre-configured `matchedGroup` (`AnimalGroup`). Real-world field operations frequently involve ad-hoc animal subsets (e.g., *"Dewormed Bella, Max, and Daisy"*). Because `QuickLogResponse` only has `matchedAnimal` (single) and `matchedGroup`, ad-hoc multiple animal selections cannot be represented.
* **Rationale & Recommendation:** Add `matchedAnimals?: Array<{ id: string; name: string; species: string; earTagNumber?: string | null }>` to `QuickLogResponse` to support ad-hoc multi-animal tagging without requiring a pre-existing database group.

#### 6. All-or-Nothing Prescription Refusal Discards Valid Clerical Records
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Lines 101–106 (CUJ 4) and Lines 267–274 (Prompt Instructions)
* **Discrepancy:** If a user submits mixed input containing both a valid historical record and a diagnostic question (e.g., *"Gave Bella 5ml Albendazole today, but she is still coughing, what antibiotic can I give her?"*), the prompt enforces hard refusal (`REJECTED_PRESCRIPTION_REQUEST`), completely discarding the valid treatment record (`Gave Bella 5ml Albendazole today`).
* **Rationale & Recommendation:** Decouple medical advice refusal from clerical record extraction. Introduce `action: 'DRAFT_GENERATED_WITH_ADVISORY'` or include a `prescriptiveWarning?: string` field in `QuickLogResponse`. This allows the UI to populate the draft record while simultaneously rendering the non-prescriptive legal warning banner.

#### 7. Missing Native Structured Output Schema Enforcement (`responseSchema`)
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Lines 267–280 (System Prompt Output Rules) and Lines 371–372 (Implementation Plan)
* **Discrepancy:** The design relies on free-text system prompt instructions and string regex parsing (`extractJsonFromText`). The `@google/genai` SDK supports native type-safe structured outputs (`config: { responseMimeType: "application/json", responseSchema: ... }`), which guarantees valid JSON conforming strictly to schema without hallucinated keys or markdown wrapping.
* **Rationale & Recommendation:** Update the technical plan to utilize `@google/genai`'s native `responseSchema` configuration with a typed schema object, eliminating regex post-processing and malformed JSON parse exceptions.

#### 8. Promotional Narrative Fluff in Overview and Problem Statements
* **Reviewer Lens:** `egm-style`
* **Affected Scope:** Line 11 (Overview) and Lines 24–25 (The Problem)
* **Discrepancy:** The text uses subjective storytelling and emotive prose ("intense physical labor, often under bright sunlight, in noisy barns, and with soiled hands", "dirty hands make touchscreen typing difficult", "paper records are left in pockets and lost").
* **Rationale & Recommendation:** Replace narrative dramatization with neutral, objective engineering phrasing: *"Field operating conditions (bright ambient sunlight, acoustic barn noise, wet/soiled hands, and physical paper notes) impede multi-step touchscreen data entry and increase manual recording error rates."*

#### 9. Hyperbolic and Banned Promotional Adjectives / Buzzwords
* **Reviewer Lens:** `egm-style`
* **Affected Scope:** Lines 11, 38, 39, 293, 318, 319
* **Discrepancy:** The document incorporates several promotional adjectives, vague marketing buzzwords, and absolute assertions (e.g., *"multimodal clerical data-entry bridge"*, *"rapid uploads"*, *"High-accuracy extraction"*, *"instant client-side downsampling"*, *"Catastrophic failure mode"*, *"guarantees human oversight"*).
* **Rationale & Recommendation:** Replace with disciplined technical phrasing:
  * *"multimodal clerical data-entry bridge"* -> *"multimodal data-entry interface"*
  * *"rapid uploads"* -> *"uploads under 1.5 seconds"*
  * *"High-accuracy extraction"* -> *"Entity extraction targeting ≥ 90% precision"*
  * *"instant client-side downsampling"* -> *"client-side downsampling prior to upload"*
  * *"Catastrophic failure mode"* -> *"High risk of record corruption"*
  * *"guarantees human oversight"* -> *"requires explicit human confirmation before database commit"*

---

### 🟢 Nits

#### 10. Conflation of MediaRecorder and Web Audio API for Live Waveforms
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Line 291
* **Recommendation:** Rephrase to specify using `MediaRecorder` for audio capture, coupled with Web Audio `AudioContext` and `AnalyserNode` for real-time SVG waveform rendering.

#### 11. Missing In-Flight Request Abort Management on Modal Dismissal
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** Lines 137–149, 295–296
* **Recommendation:** Bind an `AbortController` signal to the fetch request, cancelling active network requests when `QuickLogModal` unmounts or is closed.

#### 12. Inconsistent UI Nomenclature (Drawer vs. Modal vs. Card)
* **Reviewer Lens:** `egm-style`
* **Affected Scope:** Lines 29, 41, 151, 297
* **Recommendation:** Standardize UI component terminology throughout the document to "Draft Confirmation Modal".

#### 13. Open Questions Lack Architectural Defaults and Resolution Criteria
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Lines 58–64 (`## Open Questions`)
* **Recommendation:** Establish concrete defaults for Q1, Q2, and Q3.

#### 14. Non-Standard Gemini Model Identifier
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Lines 18, 144, 313
* **Recommendation:** Specify production model identifier string as `process.env.GEMINI_MODEL || "gemini-2.5-flash"` to prevent SDK runtime initialization failures.
