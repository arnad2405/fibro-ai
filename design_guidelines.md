# Cross-Border Tax Platform - Design Guidelines

## Design Approach: Fintech Reference-Based (Stripe + Gusto + Mercury)

Drawing from **Stripe's minimalist precision**, **Gusto's approachable professionalism**, and **Mercury's sophisticated fintech aesthetic**, create a design that balances authority with accessibility for immigrant users navigating complex tax scenarios.

---

## Color System

**Primary Palette:**
- Navy/Slate Foundation: Deep navy (#0F172A) for headers, critical text, and authority elements
- Teal Accents: Sophisticated teal (#0D9488) for CTAs, links, and interactive states
- Warm Neutrals: Warm gray (#78716C) for body text, subtle stone (#F5F5F4) for backgrounds

**Semantic Colors:**
- Success: Emerald green (#10B981) for savings, confirmations
- Warning: Amber (#F59E0B) for attention items
- Error: Rose (#EF4444) for validation issues
- Info: Sky blue (#0EA5E9) for tips and guidance

**Background Treatments:**
- Primary: White (#FFFFFF) for main content areas
- Secondary: Stone-50 (#FAFAF9) for alternating sections
- Elevated: White with shadow-lg for cards and modals
- Hero Gradient: Navy-to-teal gradient (from-slate-900 via-slate-800 to-teal-900)

---

## Typography

**Font Families:**
- Primary: Inter (Google Fonts) - all UI elements
- Fallback: System UI stack

**Scale:**
- Hero Headlines: text-5xl md:text-6xl, font-bold, tracking-tight, text-slate-900
- Section Headers: text-3xl md:text-4xl, font-semibold, text-slate-800
- Card Titles: text-xl font-semibold, text-slate-900
- Body: text-base leading-relaxed, text-stone-700
- Labels: text-sm font-medium, text-slate-600
- Legal: text-xs text-slate-500

---

## Layout System

**Spacing Units:** 2, 4, 6, 8, 12, 16, 20, 24, 32

**Containers:**
- Page: max-w-7xl mx-auto px-6 md:px-12
- Content: max-w-4xl for reading
- Forms: max-w-2xl mx-auto
- Chat: w-96 fixed (desktop), full sheet (mobile)

**Section Padding:**
- Desktop: py-20 to py-32
- Mobile: py-12 to py-16

**Grids:**
- Value Props: lg:grid-cols-3 gap-8
- Use Cases: lg:grid-cols-3 gap-6
- Countries: md:grid-cols-2 gap-4
- Results: md:grid-cols-2 gap-6

---

## Component Library

### Navigation
**Header:** Sticky top, white background, shadow-sm, py-4, logo left, minimal nav right, border-none

### Cards
**Elevated Style:** bg-white rounded-2xl shadow-lg hover:shadow-xl p-8, border-none, transition-shadow
**Interactive:** Hover lift (translateY(-4px)), checkmark badge (teal circle, white check) when selected
**Country Cards:** Flag emoji (text-5xl), name (text-lg font-semibold), checkbox, shadow-md hover:shadow-lg

### Forms
**Inputs:** rounded-xl h-12 px-4, border border-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100, shadow-sm
**Checkboxes:** Custom h-6 w-6, rounded-md, teal checked state
**Dropdowns:** react-select styled to match inputs, teal focus states

### Buttons
**Primary CTA:** bg-teal-600 hover:bg-teal-700 text-white rounded-xl px-8 py-3.5 font-semibold shadow-md hover:shadow-lg
**Secondary:** border-2 border-slate-300 hover:border-teal-500 hover:bg-teal-50 rounded-xl px-8 py-3.5 font-semibold
**Hero Buttons (on image):** backdrop-blur-md bg-white/90 rounded-xl px-8 py-3.5 font-semibold shadow-xl

### Chat Interface
**Desktop:** Fixed right, w-96, shadow-2xl, bg-white
**Mobile:** Bottom sheet, slide-up, rounded-t-3xl
**Messages:** User (bg-teal-50 border-l-4 border-teal-500), AI (bg-slate-50), rounded-2xl p-4
**Quick Chips:** rounded-full bg-white border-2 border-slate-200 hover:border-teal-500 px-4 py-2

### Results Components
**Timeline:** Vertical stepper, connecting lines (border-l-2 border-slate-200), date badges (bg-teal-100 text-teal-900 rounded-full px-3 py-1)
**Strategy Cards:** shadow-lg rounded-2xl p-6, icon (text-teal-600), savings badge (bg-emerald-50 text-emerald-700 rounded-lg px-3 py-1.5 font-semibold)
**Comparison Panels:** Side-by-side, bg-slate-50 rounded-xl p-6, shadow-inner for differentiation

---

## Key Screens

### Home (Hero-Driven)
**Hero:** Full-width professional image of diverse team in modern office, gradient overlay (from-slate-900/80 to-teal-900/60), h-screen
**Content:** Centered max-w-4xl, white text, two CTAs stacked mobile/side-by-side desktop with backdrop-blur backgrounds
**Value Props:** 3-column grid, bg-white shadow-lg cards, teal icons (lucide-react), py-24 section
**Trust Section:** bg-slate-50 py-20, client logos in grayscale, subtle testimonials

### Country Selection
**Layout:** Centered max-w-3xl, question header (text-slate-900), primary countries grid (2x2 with flags), "Other" dropdown expands inline
**Progress:** Top bar, teal fill showing 2/5 steps
**Footer:** Sticky bg-white shadow-t, "Continue" button (teal, disabled state in gray)

### Personalization Form
**Structure:** All fields visible, grouped sections with slate-700 headers, selected countries as teal pills at top, single-column max-w-2xl
**Validation:** Inline errors (text-red-600, shake animation), success checks (text-emerald-600)
**Submit:** Fixed mobile footer, teal CTA right-aligned desktop

### Results Dashboard
**Layout:** 2/3 main content (timeline or strategies), 1/3 sidebar (stats cards shadow-lg, next steps, chat preview)
**Stats Cards:** White bg, shadow-lg, rounded-xl, large numbers (text-3xl font-bold text-slate-900), labels (text-sm text-slate-600)
**Mobile:** Stack all, chat as bottom sheet trigger (teal floating action button)

---

## Images

**Hero Image:** High-quality photo of diverse professionals collaborating in modern office environment, natural lighting, professional attire. Full-width background with gradient overlay. Hero buttons use backdrop-blur-md bg-white/90.

**Section Images:** Use lucide-react icons in teal for value props, avoid photos except hero to maintain clean, professional aesthetic.

**Flags:** Emoji flags (🇮🇳 🇸🇬 🇦🇪 🇨🇳) in country selection grid.

---

## Animation

**Subtle Interactions:**
- Card hover: translateY(-4px) + shadow upgrade (300ms ease)
- Page transitions: Fade content (400ms)
- Chat: Slide from sides (250ms)
- Form errors: Horizontal shake (200ms)
- Loading: Skeleton screens (slate-200 shimmer)

**No animations:** Hero section, scroll reveals, background effects

---

## Trust & Accessibility

**Disclaimers:** text-sm italic text-slate-500 mt-6, subtle but visible
**Contrast:** All text meets WCAG AA, navy on white, warm gray on stone backgrounds
**Touch Targets:** Minimum 44x44px throughout
**Focus States:** Visible ring-4 in teal-100 for keyboard navigation
**Success/Error:** Color + icon + text for clarity

This creates a sophisticated, trustworthy fintech experience with generous breathing room, shadow-based depth, and a refined color palette that guides users through complex tax scenarios with confidence.