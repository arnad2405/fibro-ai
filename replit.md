# Cross-Border Tax Platform

## Overview

A compliance-first cross-border tax platform ("Fibro AI") for immigrants in the U.S. The core value proposition is helping users identify exactly which US tax forms they need to file, understand key deadlines, and avoid heavy penalties. The platform uses a CPA-validated questionnaire decision tree (11 questions, 4 sections, conditional branching) to map users to specific forms (FBAR, 8938, 8621, 8833, 5471, 3520, 1116, 1040 vs 1040-NR).

The application follows a multi-step wizard flow: Home → Country Selection → Personalization (Questionnaire) → Results Dashboard, with an AI-powered tax copilot chat assistant.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context for session state, TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens (CSS variables for theming)
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Build Tool**: Vite for frontend, esbuild for server bundling
- **API Design**: RESTful endpoints under `/api/*` prefix

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)

### Key Design Patterns
- **Shared Types**: The `shared/` directory contains schema and types used by both frontend and backend
- **Session Tracking**: Client-side session management with server-side persistence for analytics
- **Event Analytics**: Custom event tracking system for user behavior analysis

### Project Structure
```
client/src/          # React frontend
  components/        # Reusable UI components
  components/ui/     # shadcn/ui components
  pages/             # Route page components
  lib/               # Utilities and context providers
server/              # Express backend
  routes.ts          # API route definitions
  storage.ts         # Database access layer
  db.ts              # Database connection
shared/              # Shared types and schema
```

## External Dependencies

### AI Integration
- **OpenAI (via Replit AI Integrations)**: Powers the context-aware Tax Copilot chat agent
- The copilot receives the user's full tax profile (visa, residency, triggered forms, deadlines, penalties) and provides form-specific guidance

### Database
- **PostgreSQL**: Primary database (connection via `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store

### UI Libraries
- **shadcn/ui**: Pre-built accessible components based on Radix UI
- **react-select**: Searchable dropdown for country selection
- **Lucide React**: Icon library

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string (auto-configured)
- `SESSION_SECRET`: Express session secret (auto-configured)
- `ADMIN_PASSWORD`: Admin analytics page password (defaults to "admin123" if not set)
- `AI_INTEGRATIONS_OPENAI_API_KEY` / `AI_INTEGRATIONS_OPENAI_BASE_URL`: OpenAI via Replit AI Integrations (auto-configured)

## Questionnaire Decision Engine (March 2026)
The personalization flow uses a CPA-validated questionnaire decision tree located at `client/src/lib/questionnaireEngine.ts`.
- **4 sections, up to 11 questions** with conditional branching (most users see 7-9)
- Sections: About You (A), Foreign Accounts (B), Investments & Retirement (C), Entities, Trusts & Gifts (D)
- Smart skip logic: NRAs skip all of Sections B/C/D (go straight to results after Section A); Green Card/Citizen skips visa years; hasForeignAccounts=NO skips foreignAccountsExceed10k
- Back/forward navigation: Users can review and change previous answers; changed answers clear downstream answers affected by skip logic
- `getNextQuestion(answers, countries)` returns next question or null when complete
- `computeResults(answers, countries)` returns triggered forms, complexity, CPA cost range
- Results page groups forms by urgency: "Action needed now", "Due with your return", "Extended deadline"
- Types: `QuestionnaireAnswers` defined in `shared/schema.ts`

### Form Mapping Accuracy Rules
- **MFJ residency election**: Non-Resident Aliens (F-1 < 5 years, work visa < 1 year) who select "Married Filing Jointly" are treated as Resident Aliens via IRC Section 6013(g) election — shown as "Resident Alien (MFJ election)"
- **Residency gating**: ALL information reporting forms (FBAR, 8938, 8621, 8833, 5471, 3520, 3520-A) only trigger for Resident Aliens — non-resident aliens are not "U.S. persons" under IRC §7701(a)(30) and have no obligation to file any of these forms
- **No base form in list**: Form 1040/1040-NR is shown in the Tax Residency card at the top; urgency group labels say "Due with Your Form 1040 Return" (or 1040-NR) instead
- **No Form 1116**: Foreign Tax Credit removed — having foreign accounts doesn't mean you paid foreign taxes; doesn't fit compliance-first focus
- **No auto-detected concept**: `isAutoInferred` removed; all forms are directly triggered by user answers
- **No CPA cost card**: Estimated CPA cost range removed from results
- **Treaty check**: Form 8833 only triggers if selected country has a US tax treaty — `usTreatyCountries` set in questionnaireEngine.ts
- **Deduplication**: Form 3520 deduplicated if triggered by both foreign trust and large gift scenarios

## FBAR Pre-fill Questionnaire & Form Preview (March 2026)
- **Questionnaire route**: `/fbar` — Typeform-style flow collecting filer info + foreign accounts
- **Preview route**: `/fbar/preview` — Full FinCEN Form 114 replica with pre-filled data
- **Entry point**: "Fill Now" on FBAR card in Results → FbarFillModal → `/fbar` questionnaire → `/fbar/preview`
- **Screens**: Intro → Name (+ suffix) → DOB → TIN → Address → Add Account (repeatable, includes institution address + optional joint owner details) → Account List → Signature Authority Question → [If yes: Add Sig Account → Sig Account List] → Review → Pre-filled Form Preview
- **Types**: `FbarFilerInfo` (with suffix), `FbarAccount` (with institution address fields + optional `jointOwnerInfo`), `FbarJointOwnerInfo`, `FbarSignatureAccount`, `FbarFormData` (with optional `signatureAccounts`) defined in `shared/schema.ts`
- **Form Preview — exact FinCEN 114 replica**:
  - Item numbers match the official FinCEN Line Item Filing Instructions exactly so users can copy-paste directly into BSA E-Filing
  - Header: Filing Type (Initial/Amended) + Calendar Year (not numbered items)
  - Part I (Items 2–14b): Type of filer (2), TIN/TIN type (3/3a), Foreign ID (4, N/A when TIN provided), DOB (5), Name last/first/MI/suffix (6/7/8/8a), Address street/city/state/ZIP/country (9/10/11/12/13), 25+ accounts interest/signature (14a/14b)
  - Part II (Items 15–23): Always shown even if no separate accounts; Max value/unknown (15/15a), account type/other (16/16a), institution name (17), account number (18), institution address street/city/state/ZIP/country (19/20/21/22/23)
  - Part III (Items 15–33): Always shown even if no joint accounts; Same as Part II + joint owner Items 24–33 populated from questionnaire `jointOwnerInfo` when available (24=number of owners, 25/25a=TIN, 26–28a=name, 29–33=address)
  - Part IV (Items 15–23, 34–43): Populated from `signatureAccounts` when user has signature authority; shows account info (15-23) + account owner details (34=last name, 35/35a=TIN, 36=first, 37/37a=MI/suffix, 38–42=address, 43=filer title). When no sig accounts, shows "Not applicable"
  - Part V (Items 15–23, 34–42): Shown as N/A — for U.S. parent corporations filing consolidated FBAR, not applicable to individual filers
  - Signature (Items 44–46): 44=filer signature, 44a=third party checkbox, 45=filer title, 46=date
  - Copy-to-clipboard button on each field value, "Copy All" button, info tooltips
  - Downloadable PDF via jspdf with bordered field boxes matching government form style (`client/src/lib/fbarPdfGenerator.ts`)
- **Data passing**: Module-level `setFbarPreviewData()` passes data from questionnaire to preview (no server round-trip, PII stays client-side)
- **Screening data flow**: Personalization answers (visa type, filing status, years on visa, selected countries) flow into FBAR via `FbarScreeningData` on `FbarFormData.screening`; displayed in form header (web) and PDF "Tax Profile" line
- **Smart defaults**: TIN type inferred from visa/years (Green Card→SSN, Student/F-1/J-1→ITIN, work visa <1yr→ITIN); single selected country pre-fills account country; reporting year 2024, filer type Individual, country defaults to US
- **No duplicate questions**: FBAR questionnaire does not re-ask visa, filing status, or country — these flow from the personalization session
- **Filing Guide route**: `/fbar/guide` — Field-by-field reference guide to FinCEN Form 114 (no data needed, navigated to directly from FbarFillModal "Filing Guide" button). Uses `FbarFormGuideView` component with same Parts I–V + Signature structure but shows plain-English descriptions instead of values.
- **Files**: `client/src/pages/FbarQuestionnaire.tsx`, `client/src/pages/FbarPreview.tsx`, `client/src/pages/FbarGuide.tsx`, `client/src/components/FbarFormView.tsx`, `client/src/components/FbarFormGuideView.tsx`, `client/src/lib/fbarPdfGenerator.ts`, `client/src/components/FbarFillModal.tsx`

## Recent Changes (March 2026)
- Replaced 5-question personalization with CPA-validated 11-question decision tree questionnaire
- Added section-based progress (not question counts) to reduce cognitive load
- All yes/no questions use simple Yes/No answers (no "unsure" option)
- Results page now shows forms grouped by deadline urgency with penalty info
- Added complexity assessment (Simple/Moderate/Complex) with estimated CPA cost range
- Tax residency determination (1040 vs 1040-NR) shown prominently in results
- Accuracy improvements: residency-gated forms, treaty country validation, base form in results
- Back/forward navigation in questionnaire with answer preservation and smart downstream clearing
- Deadline reminder signup: Bell icon + "Set reminders" button next to "Your Required Forms" heading opens a modal listing user's deadlines with email signup (reuses beta-signup API endpoint)

## Decision Engine Test Suite
- **Location**: `client/src/lib/__tests__/questionnaireEngine.test.ts`
- **Runner**: Vitest (`npx vitest run client/src/lib/__tests__/questionnaireEngine.test.ts`)
- **Coverage**: 98 tests across 16 test groups covering:
  - Tax residency determination (all visa × years × filing status combinations)
  - MFJ residency election for NRA scenarios
  - Form triggering logic for all 7 forms (FBAR, 8938, 8621, 8833, 5471, 3520, 3520-A)
  - Residency gating (FBAR/8938 excluded for NRAs)
  - Treaty country validation for Form 8833
  - Form 3520 deduplication (trust + gift)
  - Skip logic (NRA skips Sections B/C/D, Green Card skips years, no foreign accounts skips exceed10k)
  - Dynamic question text (FATCA thresholds by filing status)
  - Complexity level calculation
  - Deadline ordering
  - Penalty exposure calculation (fixed amounts, variable flags, dedup, max scenario)
  - Real-world regression scenarios (including the MFJ/F-1 bug)
- **Run after any changes to `questionnaireEngine.ts`** to catch regressions

## Admin Analytics
The admin analytics page is accessible at `/admin/analytics` and requires password authentication.
- Password is set via `ADMIN_PASSWORD` environment variable
- Authentication tokens are stored in localStorage for session persistence
- Backend validates Bearer token against the admin password