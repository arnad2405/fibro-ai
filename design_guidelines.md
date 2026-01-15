# Cross-Border Tax Platform - Design Guidelines

## Design Approach: Fintech Reference-Based (Stripe + Gusto)

This tax compliance platform requires trust, clarity, and professional polish. Drawing from **Stripe's minimalist precision** and **Gusto's approachable professionalism**, create a design that balances authority with accessibility for immigrant users navigating complex tax scenarios.

---

## Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - headings and UI
- Secondary: System UI stack - body text for performance

**Hierarchy:**
- Hero Headlines: text-5xl md:text-6xl, font-bold, tracking-tight
- Section Headers: text-3xl md:text-4xl, font-semibold
- Card Titles: text-xl font-semibold
- Body Text: text-base, leading-relaxed
- UI Labels: text-sm font-medium
- Legal/Disclaimers: text-xs text-gray-600

---

## Layout System

**Spacing Primitives:** Use Tailwind units: **2, 4, 6, 8, 12, 16, 20**

**Containers:**
- Page wrapper: max-w-7xl mx-auto px-6 md:px-8
- Content sections: max-w-4xl for text-heavy content
- Forms: max-w-2xl mx-auto
- Chat sidebar: fixed w-96 (desktop), full-screen sheet (mobile)

**Grid Strategy:**
- Value props: 3-column grid (lg:grid-cols-3)
- Use case cards: 3-column grid
- Country checkboxes: 2-column grid (md:grid-cols-2)
- Result cards: 2-column grid (md:grid-cols-2)
- Single column for forms and timelines

---

## Component Library

### Navigation
- **Top Nav:** Sticky header with logo left, minimal links right, subtle border-bottom
- **Progress Indicator:** Stepped progress bar showing current position in flow (Home → Use Case → Countries → Personalize → Results)

### Cards
- **Primary Cards:** Rounded corners (rounded-xl), subtle shadow (shadow-sm hover:shadow-md), border (border-gray-200), padding p-6
- **Interactive Cards:** Hover lift effect (transform transition), checkmark indicator when selected
- **Country Cards:** Flag emoji (text-4xl) + country name + checkbox, organized in grid

### Forms
- **Input Fields:** Rounded borders (rounded-lg), consistent height (h-12), focus ring (ring-2 ring-blue-500)
- **Checkboxes:** Large touch targets (h-5 w-5), custom styling with checkmarks
- **Dropdowns:** react-select with custom styling matching input fields
- **Submit Buttons:** Full-width on mobile, auto-width on desktop, right-aligned

### Buttons
**Primary CTA:** Solid blue background, white text, rounded-lg, px-8 py-3, font-semibold, hover state with slight darkening
**Secondary CTA:** Outlined style, border-2, transparent background, hover with subtle background
**Blurred Background (Hero/Image):** backdrop-blur-md bg-white/90, no custom hover states

### Chat Interface
**Desktop:** Fixed right sidebar, w-96, shadow-xl, border-l
**Mobile:** Bottom sheet overlay, slide-up animation, full-width
**Message Bubbles:** User messages align right (bg-blue-100), AI messages align left (bg-gray-100), rounded-2xl, p-4, max-w-xs
**Quick Suggestions:** Pill-shaped chips (rounded-full, border, px-4 py-2)

### Results Dashboard
**Timeline:** Vertical stepper with connecting lines, date badges, country-specific items color-coded
**Strategy Cards:** Icon + title + description + estimated savings badge (bg-green-100 text-green-800), rounded corners
**Scenario Simulator:** Side-by-side comparison panels with sliders, real-time calculation display

---

## Key Screens Layout

### Home Page (Hero-Focused)
- **Hero Section:** Full-width with gradient background (blue to teal), centered content, h-screen on desktop
- **Headline + Subhead:** Centered, max-w-3xl
- **Two CTA Buttons:** Stacked on mobile, side-by-side on desktop, equal prominence
- **Value Props Section:** 3-column grid below fold, icons + titles + descriptions
- **No traditional footer** - keep focus on CTAs

### Country Selection (Form-Focused)
- Centered layout with question at top
- Grid of primary countries (4 checkboxes with flags)
- "Other" section expands inline with searchable dropdown
- Sticky footer with "Continue" button (disabled state until selection)
- Progress indicator at top

### Personalization Form (Single-Page Form)
- All fields visible, no accordions
- Logical grouping with section headers
- Pre-filled countries in read-only pills at top
- Single CTA at bottom, fixed on mobile scroll

### Results Dashboard (Multi-Column Information)
- **Left Column (main content, 2/3 width):** Timeline or strategy cards based on use case
- **Right Sidebar (1/3 width):** Quick stats, next steps, chat preview
- **Tabs for different sections** if content is extensive
- Mobile: Stack everything, chat becomes bottom sheet

---

## Images

**Hero Image:** Large, professional image of diverse professionals collaborating or reviewing documents. Placement: Full-width background with overlay gradient (blue to transparent), content overlaid with blurred-background buttons.

**Section Illustrations:** Icon-based illustrations (via lucide-react) instead of photos for value props - keep it clean and professional.

**Country Flags:** Use emoji flags (🇮🇳 🇸🇬 🇦🇪 🇨🇳) for visual recognition, no image assets needed.

---

## Animation & Interaction

**Minimal, Purposeful Animations:**
- Card hover: Subtle lift (translateY(-2px)) and shadow increase
- Page transitions: Fade in content (300ms)
- Chat messages: Slide in from respective sides
- Form validation: Shake animation for errors
- Loading states: Skeleton screens, not spinners

**NO animations for:** Buttons on hero, section reveals, scroll effects

---

## Trust & Accessibility

- Display "Consult a professional" disclaimers prominently but not intrusively (text-sm, italic, mt-4)
- WCAG AA compliance: All text meets contrast requirements, keyboard navigation throughout
- Error states: Red accent (text-red-600), clear messaging
- Success states: Green accent (text-green-600), confirmation messages
- Consistent 44x44px minimum touch targets

---

This design creates a professional, trustworthy experience that guides users through complex tax scenarios with clarity and confidence while maintaining the approachable feel needed for immigrant users navigating unfamiliar systems.