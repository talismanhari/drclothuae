# Wash Lab UAE Website

Premium laundry web experience for Abu Dhabi, built with React + Vite + Tailwind CSS v4.

## Project Status

The current implementation includes a complete branded landing page and interactive booking/tracking flow designed for a premium laundry service.

## What Has Been Implemented So Far

### 1. Brand-Led Marketing Website

- Premium visual identity using custom typography (Cinzel + Plus Jakarta Sans)
- Multi-section homepage with hero, service highlights, trust signals, and CTAs
- UAE-inspired geometric motifs and decorative visual system
- Animated reveals, floating accents, timeline pulse, and polished transitions
- Mobile-responsive layout with section-based navigation

Primary UI composition is handled in `src/App.tsx` with supporting styles in `src/index.css`.

### 2. Booking Experience (Multi-Step)

Implemented in `src/components/BookingSection.tsx`:

- 3-step booking flow: service selection -> schedule/details -> confirmation
- Service cards connected to centralized service catalog
- Form validation for customer name, phone, address, and pickup slot
- Date and time slot selection via reusable date-picker component
- Booking summary review before confirmation
- WhatsApp deep-link handoff with structured booking message

### 3. Order Management and Tracking Logic

Implemented in `src/lib/orders.ts` and `src/components/TrackingSection.tsx`:

- Local order creation with unique `WL-XXXX` IDs
- Local persistence of recent orders using `localStorage`
- Recover-and-track latest order on revisit
- Stage engine with realistic progress model:
  - Order Placed
  - Picked Up
  - In Cleaning
  - Out for Delivery
  - Delivered
- Progress percent and ETA labeling
- Demo resolution fallback for unknown typed IDs
- Order history UI with active vs past grouping

### 4. Tracking Timeline UI

Implemented in `src/components/OrderTimeline.tsx`:

- Visual 5-stage timeline with active/completed states
- Animated progress bar and current-stage emphasis
- Human-readable status/ETA display

### 5. Customer Support Chat Assistant

Implemented in `src/components/ChatBot.tsx`:

- Floating chat assistant with open/close animations
- Smart idle hint prompt to nudge first interaction
- Quick actions:
  - Location and directions
  - Store timings
  - Order updates (scrolls to tracking section)
  - Customer service (opens WhatsApp)
- Accessibility behaviors (ESC close, outside click close)

### 6. Services and Time Window Catalog

Implemented in `src/lib/services.ts`:

- Expanded services list with icons, descriptions, and base pricing
- Shared pickup time windows for booking flow

### 7. Frontend Build and Runtime Configuration

Implemented in `vite.config.ts`:

- React + Tailwind CSS v4 setup
- `@` alias for `src`
- Figma Make plugins and site config integration
- Environment-aware `base` path for production deployment (`/washlabuae/`)
- Source map strategy for development preview mode

## Tech Stack

- React 19
- TypeScript 5
- Vite 8
- Tailwind CSS v4

## Local Development

```bash
pnpm install
pnpm dev
```

Build:

```bash
pnpm build
```

Preview build:

```bash
pnpm preview
```

## Notes

- Some local workspaces may include a mirrored `washlabuae/` folder for editing convenience; the main app source lives at the repository root.
- Current feature set is production-oriented for marketing + booking/tracking prototype behavior using client-side persistence.

## Suggested Next Milestones

1. Replace local persistence with backend APIs (orders, customer profiles, status updates).
2. Add authenticated admin operations for stage updates.
3. Add automated tests for booking validation and order-status progression.
4. Integrate analytics and conversion tracking for booking funnel optimization.
