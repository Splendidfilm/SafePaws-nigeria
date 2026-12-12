# SafePaws AI Quick-Log Assistant

* **Author:** SafePaws Engineering & EGM Goldfish Reviewers
* **Date:** 2026-10-29

## Overview

Operating livestock farms, dog kennels, or commercial breeding setups across Nigeria (e.g., Ibadan, Kaduna, Jos, Ogun, Abuja) involves intense physical field labor. Handlers and farm managers work with soiled hands, under direct sunlight, and in active livestock pens. Currently, logging operational events in SafePaws requires manual data entry: navigating dropdowns, opening date pickers, entering dosages, and selecting target animals one by one across dedicated pages (`/dashboard/health`, `/dashboard/animals`). Consequently, health and medical treatments are either logged days late or lost completely.

The **SafePaws AI Quick-Log Assistant** introduces a focused multimodal clerical bridge:
1. **Multimodal Field Capture:** Handlers record a 10–30 second voice note (strictly capped at 30 seconds for low-latency 2G/3G transmission) or type a freeform text snippet in natural Nigerian English, Pidgin, or agricultural shorthand (e.g., *"Gave all 15 Boer does 2ml Ivomate for deworming today, Dr. Sanusi handled it"* or *"Bingo got his 5-in-1 booster today at clinic"*).
2. **Phase 1 Scoped Extraction via Gemini:** Powered by Gemini 3.8 Flash via `@google/genai`, the system parses unstructured input into typed, structured operational event records strictly limited to **Vaccinations** and **Treatments**.
3. **Batch & Group Logging Support:** Handlers can log single events or batch events across an entire `AnimalGroup` (e.g., *"Dewormed all goats in Pen B"*) or multiple selected animals in one operation.
4. **Mandatory Human-in-the-Loop Confirmation:** The AI **never writes directly to the database**. It immediately opens an editable draft confirmation modal where every field must be verified. A persistent inline reminder highlights any unfilled required fields (e.g., vaccine name, administration date, or medication title) and blocks saving until resolved.
5. **Inviolable Non-Prescriptive Guardrails:** The assistant strictly documents observed historical events. If a user queries dosages, asks for drug recommendations, or seeks a medical diagnosis, the system triggers a hard refusal, displays a standardized veterinary safety notice, and directs them to licensed Nigerian veterinary clinics.
6. **Per-Handler Quota Budgeting & 70% Proactive Warning:** To protect the shared free-tier Google GenAI API limits (15 RPM / 1,500 RPD), each handler is allocated a daily quick-log limit (e.g., 10 logs/day). When a handler reaches 70% of their daily allowance, an on-screen warning banner appears indicating remaining quota. At 100%, the app seamlessly transitions to the standard manual form with raw text pre-filled.

## Analysis

### 1. Contrarian & Code Minimization (YAGNI)
* **Narrowed Phase 1 Focus:** Deferring breeding records and heat logs reduces prompt complexity, eliminates date projection edge cases, and focuses entirely on the highest-frequency field tasks: routine deworming, clinical treatments, and vaccinations.
* **Reuse of Existing API Endpoints:** Approved drafts from the confirmation modal dispatch directly to existing production routes: `/api/health/vaccinations`, `/api/health/treatments`, and `/api/health/batch`. No redundant database mutation logic is created.

### 2. Infrastructure & Quota Economics
* **Audio Optimization:** Voice notes are compressed client-side (16kHz mono WebM/MP4) with a hard 30-second cap, keeping payloads under 100KB for fast uploads over rural Nigerian networks.
* **Proactive 70% Quota Warning:** Tracking per-handler daily usage in session/cache prevents sudden drop-offs. When usage crosses 70%, the UI displays: *"You have used 70% of your daily AI logs (X logs remaining today)"*.
* **Graceful Quota Circuit Breaking:** Once a handler's limit or Google's 429 rate limit is reached, the UI notifies the user and populates the raw transcription into standard manual input fields so no typing or voice thought is wasted.

### 3. Field Ergonomics & UX Review
* **Persistent Mobile FAB:** A floating microphone button on `/dashboard`, `/dashboard/health`, and `/dashboard/animals`.
* **Group Resolution:** When a group name or pen is mentioned (e.g., *"Pen B"*), the system resolves the group against the user's `AnimalGroup` records and populates a multi-animal confirmation checklist so the user can verify each animal in the batch.
* **Incomplete Field Reminders:** If key fields (e.g., specific vaccine brand, batch number, or treatment date) could not be extracted with high confidence, the modal marks them with prominent amber warning badges and inline guidance, disabling the final save action until confirmed.

### 4. Nigerian Domain Semantics & Vernacular
* Prompt engineering explicitly incorporates Nigerian veterinary terminology:
  * *"Kata"* maps to Peste des Petits Ruminants (PPR) vaccine.
  * *"ARV / Anti-Rabies / Rabisin"* maps to canine rabies vaccination.
  * *"5-in-1 / DHLPP"* maps to core canine combination vaccine.
  * *"Ivomate / Ivermectin"* maps to `DEWORMING` treatments.
* Timestamps are anchored strictly to the `Africa/Lagos` timezone for reliable relative date resolution ("today", "yesterday afternoon").

### 5. Legal & Regulatory Compliance
* Complies with the Veterinary Council of Nigeria (VCN) Act: zero diagnostic predictions, zero prescriptive drug recommendations, zero dosage advice.
* Clerical transcription only. If prescriptive phrasing is detected, the API returns `REJECTED_PRESCRIPTION_REQUEST` with a clinic referral notice.

## Goals vs. Non-Goals

### In-Scope Goals
* **Voice (30s max) & Text Input:** Mobile-first audio recording with client-side compression and text box fallback.
* **Phase 1 Event Parsing:** High-accuracy extraction strictly for `Vaccination` and `Treatment` records.
* **Batch / Group Logging:** Resolving group names (`AnimalGroup`) and individual animal names into a multi-animal review checklist.
* **Mandatory Confirmation & Field Reminders:** Modal requiring user review, with continuous visual warnings for missing fields.
* **Handler Quota Guardrails:** Per-user daily limits with a proactive 70% warning banner and 100% graceful fallback to manual entry.
* **Non-Prescriptive Safety:** Automated refusal for any medical advice or prescription queries.

### Out-of-Scope Non-Goals
* **Breeding & Heat Logging (Deferred):** Tracking matings, heat observations, and pregnancy statuses is deferred to Phase 2.
* **Autonomous Database Saves:** The AI will never write to PostgreSQL without an explicit human click.
* **Veterinary Diagnostics or Prescriptions:** No symptoms-to-medication suggestions.
* **Direct Transport Quote Calculations:** Admin transport route pricing remains distinct from animal health logging.

## Alternatives Weighed

1. **All-in-One Launch (Including Breeding, Heat, and Births):**
   * *Rejected:* Greatly increases prompt size, risks inaccurate gestation date projections, and dilutes focus from core daily field treatments and deworming.
2. **Audio Longer Than 30 Seconds:**
   * *Rejected:* Files exceeding 30s experience high failure rates on rural 2G/3G networks and consume excessive Gemini audio tokens.
3. **Hard Cutoff Without Warning:**
   * *Rejected:* Abruptly cutting off the AI when quota is hit creates frustration. Adding a 70% warning banner provides clear transparency to handlers in the field.

## Key Decisions & Staging for Next Steps

* **Decision 1:** Restrict Phase 1 strictly to Vaccinations and Treatments (single and batch).
* **Decision 2:** Impose a hard 30-second recording limit on client-side audio.
* **Decision 3:** Implement per-handler daily quotas with a 70% warning banner and a clean fallback to manual entry forms.
* **Decision 4:** Block saving with persistent visual cues whenever mandatory fields are unfilled.
* **Next Step:** Proceed to `/egm-draft` to formalize the living specification under `docs/designs/ai_quick_log_assistant.md`.
