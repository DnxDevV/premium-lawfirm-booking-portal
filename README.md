# ⚖️ Hargrove & Associates — Law Firm Landing Page

> **A production-grade, portfolio-ready legal tech website with an integrated multi-step consultation booking system — built with React 18, Tailwind CSS, and Lucide React.**

---

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Lucide](https://img.shields.io/badge/Lucide_React-latest-F56565?style=flat-square)](https://lucide.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-D4AF37?style=flat-square)](LICENSE)

---

## 📸 Overview

A pixel-perfect, dark-themed law firm landing page that pairs authoritative editorial design with a fully interactive four-step consultation booking wizard. Every interaction — from the shimmer CTA buttons to the encrypted-connection loading spinner — is engineered to communicate trust, competence, and urgency.

**Live Demo:** _(Deploy via Vercel or Netlify — zero configuration required)_

---

## ✨ Key Features

### 🧭 Full-Page Marketing Sections
- **Sticky Navigation** — Transparent on load, transitions to a frosted-glass backdrop on scroll; includes a responsive hamburger menu for mobile.
- **Hero Section** — Full-viewport with a floating gradient orb, animated gold proof-point stats (Success Rate, Transaction Value, Years of Experience), and dual CTAs that launch the booking modal pre-filled to the correct context.
- **Practice Areas Grid** — Six clickable cards; each card opens the booking modal with that practice area pre-selected, eliminating user friction.
- **Attorney Profiles** — Three partner cards with credentials, bar admissions, and direct "Book with [Name]" entry points into the booking flow.
- **Auto-Advancing Testimonials Slider** — Cycles every five seconds with smooth CSS translate transitions and interactive dot navigation.
- **Stats Banner & CTA Section** — Full-width impact statistics and a final conversion block with a direct phone link.

### 🗓️ Multi-Step Booking Wizard
A self-contained four-step modal with complete state isolation:

| Step | Description |
|------|-------------|
| **1 — Select** | Card-grid practice area selector + optional attorney preference |
| **2 — Schedule** | Interactive month calendar (past dates and weekends disabled) + eight bookable time slots per day |
| **3 — Details** | Client intake form with real-time inline validation |
| **4 — Confirmation** | Booking reference, appointment summary card, and next-steps checklist |

### ⚡ State Management
- All booking flow state (`practice`, `attorney`, `selectedDate`, `selectedTime`, `form`, `step`) is managed with `useState` hooks scoped inside `BookingModal`.
- **Pre-fill support:** Any CTA on the page can pass a `prefill` prop to seed the modal at Step 1 with a specific practice area or attorney, reducing steps for the user.
- A stable `bookingRef` is generated once per confirmed booking (never re-randomised on render) using a dedicated `useState` initialiser inside the confirmation handler.

### 🔄 Simulated API Latency (Loading State)
When a user clicks **"Confirm Booking"** on Step 3:
1. `isLoading` is set to `true`, rendering an animated overlay on top of the modal.
2. A **spinning SVG arc ring** (gold gradient, CSS `spin-slow` keyframe) rotates around a contextual icon.
3. Double `animate-ping` pulse rings radiate outward for depth.
4. A **cycling status message** steps through four security-themed strings every 450 ms:
   - _"Encrypting client data..."_
   - _"Securing your confidential connection..."_
   - _"Reaching our scheduling servers..."_
   - _"Finalising your booking..."_
5. A **linear progress bar** fills from 0 → 100% over 1.9 seconds using a CSS `progress-fill` keyframe.
6. After 1.9 seconds the overlay fades, localStorage draft is cleared, and Step 4 renders.

This pattern demonstrates realistic async UX to any recruiter or client reviewing the project — no backend required.

### 💾 LocalStorage Draft Persistence
To protect against accidental data loss:
- The `form` state (`name`, `email`, `phone`, `summary`) is **initialised from `localStorage`** on mount via a lazy `useState` initialiser — data survives page refreshes.
- A `useEffect` hook watches the `form` object and **writes to `localStorage`** on every keystroke using the key `hgv_consultation_draft`.
- On successful booking confirmation, `localStorage.removeItem(LS_DRAFT_KEY)` is called **inside the same callback** that advances to Step 4, ensuring the draft is only cleared after a successful submission — never prematurely.
- All reads and writes are wrapped in `try/catch` to handle environments where localStorage is unavailable (e.g., private browsing with strict settings).

### 🛡️ Edge-Case Protections
- **Past dates disabled** — Calendar cells where `date < today` are rendered with `cursor-not-allowed` and no click handler.
- **Weekends disabled** — Saturday (day 6) and Sunday (day 0) are non-selectable, reflecting real business hours.
- **Step gate validation** — "Continue" on Step 2 is disabled until both a date and a time slot are selected. Step 3 runs field-level validation before triggering the loading sequence.
- **Confirm button locked during loading** — Both the Back and Confirm buttons are `disabled` while `isLoading` is true, preventing double submissions.

### 📱 Responsive Design
- Tailwind's `sm:`, `md:`, and `lg:` breakpoints deliver fully stacked mobile layouts.
- Navigation collapses to a hamburger menu with an animated dropdown panel below `lg`.
- A floating **"Book Now"** pill button is fixed to `bottom-right` on mobile (`sm:hidden` hides it on desktop).
- The booking modal is constrained to `max-h-[90vh]` with `overflow-y-auto` — fully scrollable on small screens.

### 🔒 Privacy Compliance & Legal Disclaimers
- **Attorney-client privilege notice** is displayed inline on Step 3: _"All information is protected under attorney-client privilege and will not be shared with third parties."_
- **Attorney Advertising disclosure** appears in the page footer, as required by most state bar associations.
- **Testimonial disclaimer** clarifies that results may vary and past performance is not a guarantee of future outcomes.

---

## 🛠️ Tech Stack

| Technology | Version | Role |
|---|---|---|
| **React** | 18.x | UI component tree, hooks-based state management |
| **Tailwind CSS** | 3.x | Utility-first styling, responsive breakpoints |
| **Lucide React** | latest | Consistent, tree-shakeable SVG icon set |
| **Vite** | 5.x | Lightning-fast dev server & production bundler |
| **Google Fonts** | — | Playfair Display (serif headings) + DM Sans (body) |

> The entire project ships as a **single `.jsx` file** with zero external runtime dependencies beyond the four libraries above — no Redux, no router, no component library.

---

## 🏗️ Architecture & Optimisation Notes

### Component Structure
```
LawFirmLanding           ← Root page component (scroll, menu, testimonial state)
└── BookingModal         ← Fully self-contained modal (entire 4-step wizard)
    ├── LoadingOverlay   ← Inline JSX, conditionally rendered via isLoading
    ├── StepIndicator    ← Progress bar header, driven by step integer
    ├── Step1            ← Practice + Attorney selection
    ├── Step2            ← Calendar + Time slot picker
    ├── Step3            ← Client form with validation
    └── Step4            ← Confirmation screen
```

### Simulated API Latency
Rather than a simple `setTimeout → setStep(4)`, the loading sequence uses a **dual-timer pattern**:
- `setInterval` (450 ms) cycles `loadMsgIdx` through status strings independently.
- `setTimeout` (1900 ms) is the master timer — it clears the interval, generates the booking ref, removes the localStorage draft, and advances the step atomically in one synchronous block, preventing any race conditions between the interval and the timeout.

### LocalStorage Persistence Strategy
The lazy `useState` initialiser (`useState(() => { ... })`) runs **only once** on component mount — not on every render — which is the correct pattern for reading from storage. The write `useEffect` uses `form` as its sole dependency, so it only fires when the user modifies input, not on unrelated re-renders. This is more efficient than placing the write inside the change handler, as it batches React's state updates naturally.

### CSS Custom Keyframes
Three custom animations are injected via a `<style>` tag to avoid Tailwind config modifications:
- `spin-slow` — Drives the SVG arc rotation in the loading overlay.
- `progress-fill` — Expands the loading progress bar from 0 to 100% over 1.9 s.
- `float` — Creates the gentle vertical drift on the hero's ambient background orb.

---

## 🚀 How to Run

### Prerequisites
- Node.js ≥ 18.x
- npm ≥ 9.x (or pnpm / yarn)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/hargrove-law-landing.git
cd hargrove-law-landing

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
# Create an optimised production bundle
npm run build

# Preview the production build locally
npm run preview
```

### Project Setup from Scratch (Vite)

```bash
# Scaffold a new Vite + React project
npm create vite@latest hargrove-law -- --template react

cd hargrove-law

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Install Lucide React
npm install lucide-react

# Copy LawFirmLanding.jsx into src/
# Replace the contents of src/App.jsx with:
# import LawFirmLanding from './LawFirmLanding';
# export default function App() { return <LawFirmLanding />; }

# Add Tailwind directives to src/index.css:
# @tailwind base;
# @tailwind components;
# @tailwind utilities;

# Update tailwind.config.js content array:
# content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]

npm run dev
```

---

## 📁 File Structure

```
hargrove-law-landing/
├── src/
│   ├── LawFirmLanding.jsx   ← Entire application (single file)
│   ├── App.jsx              ← Root mount point
│   └── index.css            ← Tailwind directives
├── index.html
├── tailwind.config.js
├── vite.config.js
├── package.json
└── README.md
```

---

## 🎨 Design Tokens

| Token | Value | Usage |
|---|---|---|
| Background | `#0a0f1e` | Page base |
| Surface | `#0f172a` / `#1e293b` | Cards, modal |
| Gold Primary | `#D4AF37` | CTAs, accents |
| Gold Light | `#F5D76E` | Gradient highlights |
| Gold Dark | `#B8922A` | Hover states |
| Text Primary | `#ffffff` | Headings |
| Text Secondary | `#94a3b8` | Body copy |
| Text Muted | `#475569` | Labels, disclaimers |

---

## 📄 Licence

Distributed under the **MIT Licence**. See `LICENSE` for details.

---

## 🙌 Credits

Designed and engineered as a portfolio demonstration of modern React patterns, legal tech UI conventions, and UX best practices for high-stakes conversion flows.

> _"The details are not the details. They make the design."_ — Charles Eames
