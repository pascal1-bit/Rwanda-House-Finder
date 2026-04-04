# ShakaInzu - Rwanda House Finder

## Overview

Rwanda's direct real-estate marketplace. Connects landlords with tenants directly — no commission agents (Abamashinyani), no hidden fees. Built for mobile-first users in Rwanda.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/shakainzu), Tailwind CSS, shadcn/ui, framer-motion
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Routing**: wouter
- **Forms**: react-hook-form + zod resolver

## Key Features

- Multilingual UI: English, Kinyarwanda, French (language switcher in navbar, persisted in localStorage)
- Property listings with smart filtering: district, sector, category, price range, furnished/unfurnished
- **Interactive map view**: Leaflet.js map on Browse page with color-coded pins per property type; popups with quick info + WhatsApp + View Details CTA
- Map integration: OpenStreetMap iframe on property detail pages (when lat/lng provided)
- One-click WhatsApp contact with pre-filled message in the user's language
- Property submission form for landlords
- Platform statistics: total listings, average price, district breakdowns
- Featured properties on homepage
- 14 seed listings across Kigali (Gasabo, Kicukiro, Nyarugenge), all with GPS coordinates

## Frontend Components

- `PropertyMap` (`src/components/property-map.tsx`) — Leaflet map using dynamic import; SVG color-coded markers; popup cards with WhatsApp CTA; `window.__shakaGoTo(id)` bridge for SPA navigation from popup
- `PropertyCard` — Grid view card with category gradient, price display, WhatsApp button
- Toggle in Browse page: Grid view / Map view (framer-motion AnimatePresence transition)

## Architecture

- `artifacts/shakainzu/` — React frontend (Vite, port from $PORT env var)
- `artifacts/api-server/` — Express API server
- `lib/db/` — Drizzle schema (propertiesTable)
- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod validation schemas

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Endpoints

- `GET /api/properties` — list with filters (district, sector, category, minPrice, maxPrice, isFurnished)
- `POST /api/properties` — create listing
- `GET /api/properties/featured` — 6 most recent listings
- `GET /api/properties/:id` — property detail
- `DELETE /api/properties/:id` — remove listing
- `GET /api/stats/overview` — platform statistics
- `GET /api/stats/by-district` — grouped counts per district

## Rwanda Districts

Gasabo, Kicukiro, Nyarugenge, Bugesera, Gatsibo, Kayonza, Kirehe, Ngoma, Nyagatare, Rwamagana, Burera, Gakenke, Gicumbi, Musanze, Rulindo, Gisagara, Huye, Kamonyi, Muhanga, Nyamagabe, Nyanza, Nyaruguru, Ruhango, Karongi, Ngororero, Nyabihu, Rubavu, Rutsiro, Rusizi

## Color Palette

- Primary: Terracotta orange (hsl 24 72% 45%)
- Secondary: Forest green (hsl 152 50% 15%)
- Background: Warm cream (hsl 38 40% 96%)
- Font: Plus Jakarta Sans
