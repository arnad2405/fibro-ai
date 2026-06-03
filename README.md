# Fibro AI — Cross-Border Tax Compliance for US Immigrants

> **Live Product:** [fibro-ai.com](https://fibro-ai.com) | **Repo:** [github.com/arnad2405/fibro-ai](https://github.com/arnad2405/fibro-ai)

---

## Table of Contents

1. [Why I Built This](#1-why-i-built-this)
2. [The Core Insight](#2-the-core-insight)
3. [How It Works — Architecture](#3-how-it-works--architecture)
4. [What's Built](#4-whats-built)
5. [Evaluation & Evidence](#5-evaluation--evidence)
6. [Use Cases & Impact](#6-use-cases--impact)
7. [What's Next](#7-whats-next)
8. [Running the Project](#8-running-the-project)
9. [AI Usage Disclosure](#9-ai-usage-disclosure)
10. [Collaborators & Credits](#10-collaborators--credits)
11. [Limitations & Honest Failures](#11-limitations--honest-failures)

---

## 1. Why I Built This

My friend at business school was on an H-1B in Seattle when she first ran into this. She'd used TurboTax — reasonable assumption, it's what everyone uses — and only later realized it had missed FBAR, FATCA, and PFIC entirely. She had a CPF account in Singapore, mutual fund investments, a bank account she'd kept open back home. None of it was in her return.

I faced the same problem as an F-1 at Stanford. Different visa, different country (India), same outcome: bank accounts and mutual fund investments that needed to be reported, forms I'd never heard of, and no reliable way to figure out which ones applied to me. When I eventually went to a CPA, they charged $3,000+, filed a 109-page return, and still got things wrong.

I started doing customer interviews expecting these to be edge cases, doing 40+. The pattern was identical across every corridor — India, Singapore, China, UK:

> *"GT and PwC said it was exempt. A private tax practitioner later said it was reportable."*

> *"My biggest stress is tax issues. I've held off on any investments because of the backlog of tax demands."*

> *"I would have changed my investment strategy if I'd properly understood PFIC taxation."*

The problem isn't that immigrants don't want to comply. It's that there's no accessible, accurate way to find out *what* to comply with. TurboTax ignores foreign assets entirely. CPAs who understand cross-border situations are expensive and hard to find. Reddit threads are full of conflicting answers. Most people either overpay a CPA or unknowingly skip forms they were required to file.

This is a solvable information problem. That's what Fibro AI is.

---

## 2. The Core Insight

**~90% of international tax form determination logic is the same regardless of which country you're from.**

Whether you're from India, Singapore, China, or the UK, the forms you might need to file are determined by the same small set of inputs: are you a Resident Alien or Non-Resident Alien? How long have you been in the US? Do your foreign accounts exceed $10K combined? Do you hold non-US mutual funds? Do you own a foreign company?

The *only* part that varies meaningfully by country is how foreign retirement accounts are treated — India's EPF/PPF, Singapore's CPF/SRS, China's social insurance. But even then, the form it triggers (Form 8833 for treaty positions) is the same across corridors.

This meant I could build one universal questionnaire and one universal rules engine that scales to every immigrant corridor without rebuilding anything. The country-specific retirement details live in a separate CPA reference tab, not in the main user flow.

The second design decision that shaped everything: **the LLM never touches compliance logic.** In tax, a confident wrong answer isn't an annoyance — it's a liability. Someone acts on it, misses a form, and gets a $10,000 IRS notice. So the architecture is strict: a deterministic rules engine produces all form determinations, and the LLM sits downstream to explain what the engine found. The LLM can say *why* you need to file an FBAR. It cannot decide *whether* you do.

---

## 3. How It Works — Architecture

Fibro AI runs a three-layer pipeline: deterministic rules first, AI explanation second, pre-filled form output third.

```
User Input
    │
    ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 1: Deterministic Rules Engine                │
│  questionnaireEngine.ts                             │
│  ─────────────────────────────────────────────────  │
│  • 11-question CPA-validated decision tree          │
│  • 4 sections, smart conditional branching          │
│  • Pure TypeScript logic — zero LLM involvement     │
│  • Maps inputs → triggered forms + deadlines        │
│  • 98 tests covering all edge cases                 │
└─────────────────────┬───────────────────────────────┘
                      │  Triggered forms + tax profile
                      ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 2: AI Tax Copilot                            │
│  OpenAI via Replit AI Integrations                  │
│  ─────────────────────────────────────────────────  │
│  • Receives full Layer 1 output as context          │
│  • Provides natural language explanation + Q&A      │
│  • Form-specific guidance, deadline clarification   │
│  • LLM explains — never determines compliance       │
└─────────────────────┬───────────────────────────────┘
                      │  Personalized guidance
                      ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 3: Pre-filled Form Generation (FBAR)         │
│  FbarQuestionnaire.tsx + fbarPdfGenerator.ts        │
│  ─────────────────────────────────────────────────  │
│  • Typeform-style questionnaire for filer details   │
│  • Produces pixel-accurate FinCEN Form 114 replica  │
│  • PDF generation via jspdf (PII stays client-side) │
│  • Smart defaults inferred from Layer 1 outputs     │
│  • Field-by-field filing guide at /fbar/guide       │
└─────────────────────────────────────────────────────┘
```

### User Flow

```
Home → Country Selection → Personalization Questionnaire (11Q) 
     → Results Dashboard → AI Tax Copilot Chat
                        → FBAR Pre-fill → Form Preview → PDF Download
```

### Full-Stack Architecture

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript, Wouter routing, shadcn/ui + Radix UI, Tailwind CSS |
| State Management | React Context (session), TanStack Query (server state) |
| Form Handling | React Hook Form + Zod validation |
| Backend | Node.js + Express, TypeScript/ESM, Vite + esbuild |
| Database | PostgreSQL + Drizzle ORM (shared schema in `shared/schema.ts`) |
| AI | OpenAI GPT (via Replit AI Integrations) |
| PDF Generation | jspdf |
| Analytics | Custom event tracking + Microsoft Clarity (heatmaps/session recording) + PostHog |
| Hosting | [fibro-ai.com](https://fibro-ai.com) (Replit with integrated PostgreSQL database) |

---

## 4. What's Built

### 4.1 The Questionnaire Decision Engine (`questionnaireEngine.ts`)

The core of the product. A CPA-validated decision tree that maps a user's situation to their exact filing obligations — no LLM in the loop.

- **4 sections, up to 11 questions** with conditional branching (most users see 7–9)
  - Section A: About You (visa type, residency years, filing status, citizenship)
  - Section B: Foreign Accounts (existence + balance threshold)
  - Section C: Investments & Retirement (mutual funds, retirement accounts)
  - Section D: Entities, Trusts & Gifts (foreign company ownership, trusts, large gifts)

- **Smart skip logic:**
  - Non-Resident Aliens skip all of Sections B/C/D — they are not "US persons" under IRC §7701(a)(30) and have zero information reporting obligation
  - Green Card holders and citizens skip the visa-years question
  - Users with no foreign accounts skip the $10K threshold question

- **Accuracy rules that took real work to get right:**
  - MFJ residency election: NRAs who file Married Filing Jointly are treated as Resident Aliens under IRC §6013(g) — this one tripped up the initial version
  - Treaty country validation: Form 8833 only triggers for countries with an active US tax treaty
  - Form 3520 deduplication: not double-counted if triggered by both foreign trust and large gift scenarios
  - Residency gating: all information reporting forms (FBAR, 8938, 8621, 8833, 5471, 3520) only trigger for Resident Aliens

- **Output:** Triggered forms, deadlines, penalty exposure, complexity rating, grouped by urgency ("Action needed now" / "Due with your return" / "Extended deadline")

- **98 tests across 16 test groups** in Vitest covering:
  - All visa × years × filing status combinations for residency determination
  - Form triggering logic for all 7 forms
  - Skip logic validation
  - Dynamic question text (FATCA thresholds differ by filing status)
  - Penalty exposure calculations
  - Regression scenarios (including the MFJ/F-1 bug that the first version got wrong)

### 4.2 FBAR Pre-fill & Form Preview

End-to-end pre-fill for FBAR — the most universally required form across all corridors.

- **Questionnaire (`/fbar`):** Typeform-style multi-screen flow collecting filer info + foreign accounts. Doesn't re-ask anything already captured in personalization — visa, filing status, and countries flow in automatically via `FbarScreeningData`.
- **Form Preview (`/fbar/preview`):** Pixel-accurate FinCEN Form 114 replica. Item numbers match official FinCEN Line Item Filing Instructions exactly, so users can copy-paste directly into BSA E-Filing.
  - Parts I–V: Filer info, financial accounts, joint account owners, signature authority accounts
  - Copy-to-clipboard on individual fields, "Copy All" button, info tooltips
  - Smart defaults: TIN type inferred from visa/years (Green Card → SSN; F-1/Student → ITIN)
- **PDF generation:** Full downloadable PDF via jspdf with bordered field boxes matching government form style
- **Filing Guide (`/fbar/guide`):** Plain-English field-by-field reference — no data required, navigable directly from the results page
- **PII handling:** All filer data stays client-side. No server round-trip for form data.

### 4.3 AI Tax Copilot

OpenAI-powered chat agent that sits on top of the results page:
- Gets the user's full tax profile as context — visa status, residency determination, triggered forms, deadlines, penalty exposure
- Answers form-specific questions in plain language
- Surfaces treaty considerations and common mistakes for the user's specific corridor
- Cannot override the rules engine. If the engine says you need an FBAR, the copilot explains it — it doesn't get a vote on whether you do.

### 4.4 Results Dashboard

- Compliance checklist grouped by deadline urgency
- Per-form cards: form name, filing trigger, deadline, penalty range, pre-fill CTA
- Tax residency determination (1040 vs 1040-NR) shown at the top — this is often news to first-time filers
- Email reminder signup — bell icon opens a modal listing the user's specific deadlines

### 4.5 Admin Analytics

- Custom event tracking across the full user funnel (252 commits of iteration visible in the public repo)
- Session-level metrics: events/session, engagement rate by traffic source
- Password-protected dashboard at `/admin/analytics`

---

## 5. Evaluation & Evidence

### Customer Discovery — 40+ Interviews

Interviews across diaspora WhatsApp communities (SF Singaporeans, NRI groups), Stanford GSB international students, and Reddit (r/USExpatTaxes, r/personalfinance). What I found:

- 86% of people who tested the prototype asked for beta access
- The compliance checklist — the list of required forms — was consistently described as the most valuable part
- Big 4 CPAs (GT, PwC) came up repeatedly as sources of conflicting or wrong advice on cross-border treatment
- Almost nobody knew about PFIC taxation until they'd already made costly investment decisions

### Five Experiments (Prototype Phase)

I ran five embedded experiments in the prototype to validate key assumptions before building the full version:

| Experiment | What I Was Testing | What I Found |
|---|---|---|
| First-time vs. Repeat Filers | Is the F-1→H-1B transition really the beachhead? | **64% were first-time filers** — yes |
| Country Selection | Which corridor to prioritize for GTM? | **India dominant**, then Singapore, then China/HK |
| Value Proposition | Compliance vs. Optimization vs. Planning — which resonates? | **Compliance (57%), Optimization (38%)** — compliance first |
| Personalization | Will users share PII with an AI tax platform? | **66% completed personalization** — higher than expected |
| Results Engagement | Are users actually using the copilot? | 24 used it, 12 signed up for beta |

### User Funnel (Prototype)

```
Landing Page        100%
Country Selection    10%   ← 90% drop — biggest single finding
Value Proposition     7%
Personalization       7%
Results               5%
```

The 90% drop at country selection was the most important thing the prototype taught me. It meant the landing page wasn't doing its job — users were clicking in without understanding what they were about to do. The current beta collapsed the multi-step entry into a single CTA ("Find out which forms apply →") with no intermediate screens. That's a direct result of this data.

### Technical Validation

- **98-test suite** in Vitest (`client/src/lib/__tests__/questionnaireEngine.test.ts`) — run after every change to the rules engine
- Decision tree reviewed against IRS Pub. 54, Pub. 519, FinCEN guidance, and treaty text
- FBAR item numbers verified against official FinCEN Line Item Filing Instructions
- **252 commits** of documented iteration in the public repo

### Competitive Landscape

| Competitor | Price | Cross-Border? | AI-Native? |
|---|---|---|---|
| TurboTax / H&R Block | $0–$170 | No | No |
| Expatfile | $119–$199 | Partial | No |
| MyExpatTaxes | $175–$315 | Partial | No |
| Cross-border CPA | $1,500–$5,000+ | Yes | No |
| **Fibro AI** | **$99/year** | **Yes** | **Yes** |

No existing product is both cross-border in scope and AI-native in delivery. That's the gap.

---

## 6. Use Cases & Impact

### The Primary User: F-1 → H-1B First-Time Filers

A student finishes their degree, converts their visa to H-1B, and becomes a Resident Alien for US tax purposes — often without realizing it. They've had an Indian savings account, a PPF, maybe some mutual funds, throughout their student years. None of that needed to be reported as an F-1. All of it does now. Fibro AI tells them this before April 15th, not after an IRS notice arrives.

This is who 64% of prototype users were. It's the clearest, most time-sensitive version of the problem.

### Other Use Cases

- **Mid-career immigrants** arriving with substantial home-country assets who need to understand their new US obligations from Day 1
- **Returning nationals** planning to repatriate, who need to know what exit tax implications exist before they leave
- **Cross-border CPAs** using Fibro as a pre-screening tool to onboard clients faster — the compliance checklist gives them a structured starting point for the intake conversation

### Why This Matters

There are 2M+ high-income immigrants in the US who fall into a gap: too complex for TurboTax, priced out of Big 4 advisory. The penalty regime for non-compliance hits these people hardest — not because they're trying to evade anything, but because nobody told them what they owed. An FBAR missed for five years can generate a penalty that exceeds the account balance. Fibro puts that information in front of people before the mistake happens, not after.

---

## 7. What's Next

### Near-Term (Weeks 8–10 / Active)

- **100+ concierge users:** Growing from the initial 10–20 pilot through diaspora WhatsApp groups, GSB international student network, and employer H-1B onboarding channels
- **Pricing validation:** A/B test between "AI report only" ($99) and "AI report + human CPA review" ($299)
- **Form 8938 pre-fill:** Extend the Layer 3 pipeline from FBAR to FATCA — Form 8938 is triggered more broadly across the target population and should probably have been first

### Medium-Term

- Singapore CPF/SRS and China social insurance corridor depth
- Tax Optimization module: Foreign Tax Credit (Form 1116), treaty-based exemptions, election timing
- CPA referral marketplace with 10–20% take rate on complex case handoffs

### Long-Term

Taxes are the entry point, not the destination. The compliance relationship creates a foundation to expand into adjacent financial services that immigrants also have no good solution for:

```
Cross-Border Taxes  ← Start here
        ↓
Remittances
        ↓
Cross-Border Investments
        ↓
Neo-Banking
```

Immediate addressable market: $800M–$1B (2M+ target users × ~$400 ARPU).
Total addressable platform: $5B–$10B.

---

## 8. Running the Project

### Prerequisites

- Node.js 18+
- PostgreSQL database
- OpenAI API key

### Setup

```bash
# Clone the repository
git clone https://github.com/arnad2405/fibro-ai.git
cd fibro-ai

# Install dependencies
npm install

# Set environment variables — create a .env file with:
# DATABASE_URL=your_postgres_connection_string
# SESSION_SECRET=your_session_secret
# OPENAI_API_KEY=your_openai_api_key
# ADMIN_PASSWORD=your_admin_password (defaults to "admin123" if not set)

# Push database schema
npx drizzle-kit push

# Run development server
npm run dev
```

App runs on `http://localhost:5000`. Vite proxies `/api` to Express.

### Running Tests

```bash
# Run the decision engine test suite (98 tests)
npx vitest run client/src/lib/__tests__/questionnaireEngine.test.ts
```

### Project Structure

```
client/src/
  pages/
    Home.tsx                  # Landing page
    CountrySelection.tsx
    Personalization.tsx       # 11-question questionnaire UI
    Results.tsx               # Compliance results dashboard
    FbarQuestionnaire.tsx
    FbarPreview.tsx           # FinCEN 114 form replica
    FbarGuide.tsx
  components/
    FbarFormView.tsx
    FbarFormGuideView.tsx
  lib/
    questionnaireEngine.ts    # Layer 1: Deterministic rules engine ← start here
    fbarPdfGenerator.ts       # PDF generation
    __tests__/
      questionnaireEngine.test.ts   # 98-test suite

server/
  routes.ts                   # API endpoints
  storage.ts                  # Database access layer
  db.ts                       # PostgreSQL connection

shared/
  schema.ts                   # Shared types + Drizzle schema
```

---

## 9. AI Usage Disclosure

Built with significant AI assistance throughout. Here's exactly what I used and for what:

| Tool | What I Used It For |
|---|---|
| **Replit AI / Replit Agent** | Primary dev environment — scaffolding, debugging, iterating on the full-stack codebase |
| **Claude (Anthropic)** | Architecture decisions, Tax Copilot system prompt engineering, product and GTM thinking |
| **ChatGPT (OpenAI)** | Research on IRS publications, FinCEN form structure, treaty text |
| **OpenAI GPT API** | Powers the Layer 2 Tax Copilot in production |

The compliance logic in `questionnaireEngine.ts` — every form trigger condition, residency rule, skip logic branch, and penalty calculation — was designed by me and validated against IRS Pub. 54, Pub. 519, FinCEN guidance, and treaty text. AI tools helped with implementation. They didn't write the rules.

The 98-test suite exists specifically to catch cases where AI-assisted implementation diverged from intended compliance logic. It caught at least one real bug (the MFJ/F-1 residency election).

---

## 10. Collaborators & Credits

**Arnab Dutta** — Built everything in this repo. Designed the decision engine, FBAR pre-fill pipeline, AI Tax Copilot integration, and full-stack architecture. Ran 40+ customer discovery interviews.

**Xaviera Ho** — Friend and collaborator whose firsthand experience navigating H-1B cross-border taxes was the original inspiration for Fibro AI. Contributed to product strategy, user research, and design direction. This codebase is Arnab's individual CS 153 submission.

**Libraries used:**
- [shadcn/ui](https://ui.shadcn.com/) — Component library (MIT)
- [Radix UI](https://www.radix-ui.com/) — Accessible UI primitives (MIT)
- [Drizzle ORM](https://orm.drizzle.team/) — TypeScript ORM (Apache 2.0)
- [TanStack Query](https://tanstack.com/query) — Server state management (MIT)
- [jspdf](https://github.com/parallax/jsPDF) — PDF generation (MIT)
- [Wouter](https://github.com/molefrog/wouter) — React routing (ISC)
- [Zod](https://zod.dev/) — Schema validation (MIT)
- [Vitest](https://vitest.dev/) — Test runner (MIT)

No tax codebase or base template was forked. Compliance logic and the FBAR form replica were built from primary sources:
- [IRS Publication 54](https://www.irs.gov/publications/p54)
- [IRS Publication 519](https://www.irs.gov/publications/p519)
- [FinCEN Form 114 Line Item Filing Instructions](https://bsaefiling.fincen.treas.gov/docs/FinCEN114_Line_Item_Filing_Instructions.pdf)
- [IRS Form 8938 Instructions](https://www.irs.gov/instructions/i8938)
- US-India Tax Treaty (Articles 20, 21), US-Singapore Tax Treaty

---

## 11. Limitations & Honest Failures

**What the product deliberately doesn't do yet:**
- No form filing — Fibro determines and pre-fills, it doesn't submit. That's a regulatory question for later.
- No state tax handling, no purely domestic scenarios
- Tax Optimization and Planning modules are designed but not built

**Real limitations in the current version:**
- The rules engine is well-tested for the main corridors (India, Singapore, China, UK, Canada). Edge cases for less common treaty countries haven't been fully validated.
- Only FBAR has a completed pre-fill flow. Form 8938 is next and probably should have been first — it's triggered more broadly.
- The AI Tax Copilot can still produce confident wrong answers on highly specific treaty questions. There's a disclaimer, but a disclaimer doesn't make a wrong answer safe. The right long-term fix is tighter system prompting and a retrieval layer grounded in treaty text.
- The homepage still has a high bounce rate. The prototype version lost 90% of users before they even reached the questionnaire. The current version is better, but conversion is still the open problem.

**Things I'd do differently:**
- Write the test suite first. TDD would have caught the MFJ/F-1 residency bug before it was ever deployed.
- Start with Form 8938 pre-fill instead of FBAR. I built FBAR first because the form is simpler — but FATCA has broader applicability for the target user.
- Add analytics on Day 1. The funnel data I collected from the prototype was the most useful thing I had for making product decisions. I added it late and had to retrofit it.

*Live at [fibro-ai.com](https://fibro-ai.com) · Code at [github.com/arnad2405/fibro-ai](https://github.com/arnad2405/fibro-ai)*
