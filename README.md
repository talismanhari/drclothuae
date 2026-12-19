# DoctorCloth — Dry Cleaning & Laundry Storefront (`doctorcloth.ae`)

Production MVP storefront for **DoctorCloth**, a dry cleaning and laundry service in **International City, Dubai, UAE**.

- **Address:** Shop 13, W 2, Russia Cluster, International City, Dubai, UAE
- **Phone & WhatsApp:** `+971 50 190 2039`
- **Store Hours:** `9:30 AM – 11:00 PM`
- **Pickup Window:** `6:00 PM – 10:00 PM`

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Maps & Routing:** Zero-key OpenStreetMap tiles + OSRM driving route API (with Haversine fallback)

---

## Key Features Implemented

1. **Hero & Collaborator Showcase (`src/App.tsx`, `src/components/CollaboratorCard.tsx`)**
   - Interactive floating bubbles (`InteractiveBubbles.tsx`), direct WhatsApp/Call CTAs, and a passive 3-card horizontal depth carousel (`CollaboratorCard.tsx`) featuring **Aster Clinic**, **Aster Pharmacy**, and **Aster Opticals** logos.
2. **4-Stage Doorstep Pickup Booking (`src/components/BookingSection.tsx`, `src/components/DatePicker.tsx`)**
   - **Services** → **Items & Finish** (Folded / On Hangers + garment quantity estimator) → **Schedule** (UAE address fields + `6:00 PM – 10:00 PM` slot) → **Confirm**.
   - In-place order confirmation with generated Order ID (`DC-XXXX`) and manual WhatsApp handoff (`target="_blank" rel="noopener noreferrer"`).
   - Hardened against mobile scroll-anchoring drift (`overflow-anchor: none`, `wizardTopRef` double-rAF alignment, `16px` inputs to prevent iOS auto-zoom).
3. **Order Tracking (`src/components/TrackingSection.tsx`, `src/components/OrderTimeline.tsx`, `src/lib/orders.ts`)**
   - Clean-slate manual order lookup (zero preloaded or auto-synced orders) with a 3-stage dotted timeline: **Order Picked Up** → **Processing** → **Done**.
4. **Featured Bundle Offers (`src/components/BundleOffersCarousel.tsx`, `src/data/bundleOffers.ts`)**
   - 5-card coverflow carousel with touch swipe, keyboard navigation, and direct WhatsApp / booking CTAs.
5. **Interactive Route Map (`src/components/DynamicRouteMap.tsx`)**
   - Pinned to Shop 13, W 2, Russia Cluster with browser geolocation, OSRM driving route + Haversine fallback, isolated mobile pinch-zoom/pan (`touch-action: none`), `+`/`−` zoom controls, and Google Maps directions link.
6. **Chatbot Launcher (`src/components/ChatBot.tsx`)**
   - Floating `v.mp4` video launcher with instant static SVG fallback + `poster="/logo.png"` until `onPlaying`, quick-action replies, and iOS safe-area inset support.
7. **Seasonal Christmas Layer (`src/components/ChristmasSnowOverlay.tsx`)**
   - Toggleable via `ENABLE_CHRISTMAS_THEME = true` (`pointer-events-none select-none`, `prefers-reduced-motion` guarded): 6-pointed crystalline snowfall, header logo Santa hat, and slow one-way footer snowbank + procedural corner hoarfrost.

---

## Development & Build

```bash
npm install
npm run dev          # Start local Vite dev server
npx tsc --noEmit     # TypeScript check
npm run build        # Production build to dist/
```
