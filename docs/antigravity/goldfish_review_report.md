# Goldfish Annotated Review Report: Stage 9 Remediation

**Target:** `docs/designs/ai_quick_log_assistant.md` (`Lines 353–498`)
**Status:** resolved (All 10 remediation items applied to target design document)

## Prioritized Findings & AI Suggestions

### 1. Non-Existent Target Path for Dashboard Layout (`src/app/dashboard/layout.tsx`) [`egm-codebase-details`] - Severity: High
* **Affected Scope:** [Lines 420–424](docs/designs/ai_quick_log_assistant.md#L420-L424) (Section 8)
* **Discrepancy:** The path `src/app/dashboard/layout.tsx` does not exist; the actual file is `src/app/(dashboard)/layout.tsx` which renders `DashboardShell.tsx`.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Update target file to `src/app/(dashboard)/layout.tsx` and `src/components/dashboard/DashboardShell.tsx`.

### 2. `@google/genai` API Syntax Mismatch (`inlineData` vs Modern Interactions API) [`egm-codebase-details`] - Severity: High
* **Affected Scope:** [Lines 368–371](docs/designs/ai_quick_log_assistant.md#L368-L371) (Section 2)
* **Discrepancy:** Uses legacy `inlineData` instead of `@google/genai` Interactions API multimodal parts (`{ type: 'audio' | 'image', data, mime_type }`).
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Update prompt & client instructions to construct parts using `{ type: 'audio' | 'image' | 'text', data, mime_type }`.

### 3. Underspecified Function Signatures & Missing Type Definitions [`egm-implementation-readiness`] - Severity: High
* **Affected Scope:** [Line 368](docs/designs/ai_quick_log_assistant.md#L368) (Section 2)
* **Discrepancy:** `QuickLogInputParams` and `QuickLogResult` are undefined.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Add full TypeScript interface declarations for `QuickLogInputParams` and `QuickLogResult`.

### 4. Ambiguous Quota Schema Architecture [`egm-implementation-readiness`] - Severity: High
* **Affected Scope:** [Lines 360–363](docs/designs/ai_quick_log_assistant.md#L360-L363) (Section 1)
* **Discrepancy:** Leaves database schema modeling as an open alternative (`User` fields vs `AiLogUsage` table).
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Commit definitively to adding `dailyAiLogsUsed Int @default(0)` and `aiQuotaResetDate DateTime @default(now())` directly to `User` in `prisma/schema.prisma`.

### 5. Missing `VaccinationTemplate` Query & Schema Key Inconsistency [`egm-codebase-details`] - Severity: High
* **Affected Scope:** [Lines 370, 379](docs/designs/ai_quick_log_assistant.md#L370) (Section 3)
* **Discrepancy:** Omits querying `VaccinationTemplate` in `route.ts`, and uses `name` instead of `vaccineName`.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Add `prisma.vaccinationTemplate.findMany` step and use `vaccineName`.

### 6. Mobile UI Collision: FAB Overlaps `BottomNav` [`egm-codebase-details`] - Severity: Medium
* **Affected Scope:** [Line 401](docs/designs/ai_quick_log_assistant.md#L401) (Section 6)
* **Discrepancy:** `fixed bottom-6 right-6` collides with `BottomNav` (`fixed bottom-0 h-16`).
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Change positioning to `bottom-20 right-4 lg:bottom-6 lg:right-6 z-40` for 16px mobile clearance.

### 7. Payload Property Name Mismatch for `/api/health/batch` [`egm-codebase-details`] - Severity: Medium
* **Affected Scope:** [Line 418](docs/designs/ai_quick_log_assistant.md#L418) (Section 7)
* **Discrepancy:** Dispatches `recordType` when `/api/health/batch` strictly requires `action`.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Document client payload mapping (`recordType` ➔ `action: 'VACCINATION' | 'TREATMENT'`).

### 8. Underspecified Audio Recorder Lifecycle & Hardware Stream Leaks [`egm-implementation-readiness`] - Severity: Medium
* **Affected Scope:** [Lines 386–390](docs/designs/ai_quick_log_assistant.md#L386-L390) (Section 4)
* **Discrepancy:** Loose functions without state encapsulation fail to stop `MediaStream` hardware tracks.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Specify an encapsulated `useAudioRecorder()` hook that releases hardware streams on completion and unmount.

### 9. Undefined Daily Quota Midnight Reset & Concurrency Handling [`egm-implementation-readiness`] - Severity: Medium
* **Affected Scope:** [Lines 377, 381](docs/designs/ai_quick_log_assistant.md#L377) (Section 3)
* **Discrepancy:** Does not specify the lazy midnight reset evaluation algorithm or atomic Prisma increment locking.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Detail lazy date comparison logic against `Africa/Lagos` midnight and explicitly mandate that non-draft responses (`REJECTED_PRESCRIPTION_REQUEST`, 429, 500) do NOT increment `dailyAiLogsUsed`.

### 10. Incomplete Verification Plan: Missing Test Harness & Batch Group Tests [`egm-implementation-readiness`] - Severity: Medium
* **Affected Scope:** [Lines 434–454](docs/designs/ai_quick_log_assistant.md#L434-L454)
* **Discrepancy:** Omits batch group verification and runnable integration curl commands.
* ***AI Suggestion:*** PROPOSE FIX
* ***Proposed Edit:*** Add concrete batch group verification steps and integration curl examples.
