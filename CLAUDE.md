# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Dev server with HMR
npm run build      # TypeScript check (tsc -b) + Vite build
npm run lint       # ESLint across all files
npm run preview    # Serve the production build locally
npx vitest run     # Run all tests once
npx vitest         # Run tests in watch mode
```

Environment: create a `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before running locally.

## Architecture

**Hiko** is a PWA for runners that tracks GPS position against predefined routes, detects deviation, and saves completed runs to Supabase.

### State layers

There are two state layers that must be kept separate:

- **Zustand** (`src/stores/`) — client-only, ephemeral state:
  - `useRunStore` — active run (status, elapsed time, GPS track, off-route flag, pause/resume cycles)
  - `useUserStore` — auth session and profile

- **TanStack React Query** (`src/lib/queryProvider.tsx`) — server state with caching (5-min stale, 2 retries, no refetch-on-focus). Wrap server fetches in `useQuery`/`useMutation`; don't mix Zustand and React Query for the same piece of data.

### Data flow for an active run

`useGeolocation` (hook) → streams GPS positions → `useRunStore` (Zustand) → `ActiveRun.tsx` reads the store and passes data down to `ActiveRunMap`, `RunStats`, `OffRouteBanner`. On run end, `saveRun` (`src/lib/saveRun.ts`) writes the completed run to Supabase.

### Geospatial logic

All calculations (off-route detection, progress %, pace, nearest-point projection) live in `src/lib/turfHelpers.ts` using Turf.js. The 30-metre threshold for off-route warnings is defined there. GPS tracks and route paths are GeoJSON LineStrings — keep them compatible with PostGIS.

### Routing & layout

React Router v7 with a persistent bottom nav (4 tabs) rendered in `App.tsx`. `ProtectedRoute` wraps all authenticated pages; unauthenticated users land on `/login`. The active-run screen (`/corsa`) is full-screen and hides the bottom nav.

### Map

Leaflet + React Leaflet. Default centre: Milano `[45.4642, 9.1900]`, zoom 13. OSM tiles are cached 30 days via the PWA service worker. Custom markers use `DivIcon` with class `hiko-marker`. Map components live in `src/components/Map/`.

### Path alias

`@/` resolves to `src/` — use it for all internal imports.

### Supabase types

`src/types/database.ts` contains table types. Geography columns (`path`, `tracciato_gps`, `punto_partenza`, `punto_arrivo`) are stored as GeoJSON. Keep new columns consistent with this convention.

## Team & Roles

Five-member team working toward the **15 May 2026 checkpoint**.

| Code | Role | Focus |
|------|------|-------|
| FE1  | Frontend 1 | Leaflet map, GPS tracking, Turf.js, active run screen |
| FE2  | Frontend 2 | UI screens (routes list, challenges, profile), auth pages, TanStack Query integration |
| BE   | Backend | PostgreSQL + PostGIS schema, Supabase Edge Functions, all API/CRUD logic, scoring |
| FS   | Full-stack / DevOps | Project setup, CI/CD, Zustand stores, PWA, performance, E2E testing |
| UX   | UI/UX + Frontend | Design system, Tailwind tokens, Shadcn components, cards, badges, animations |

Branch naming convention: `feature/<role>-<description>`
Examples: `feature/fe1-tracking-gps`, `feature/be-api-percorsi`, `feature/fs-pwa-setup`

Rule: **never push directly to main** — always branch → PR → review → merge.

---

## Sprint Plan

### Week 1 — Setup & Auth (14–20 Apr)
| Task | Owner | Priority |
|------|-------|----------|
| Vite + React + TS project setup | FS | High |
| Supabase + GitHub + Vercel config | FS | High |
| Design system + Tailwind + Shadcn | UX | High |
| Wireframes main screens | UX | High |
| DB schema + PostGIS + migrations | BE | Critical |
| Auth (register, login, logout) | BE | Critical |
| Auth pages + route protection | FE2 | High |
| React Router navigation layout | FE2 | High |
| Leaflet + base map integration | FE1 | High |
| PWA setup (manifest + SW) | FS | Medium |

### Week 2 — Map & Routes (21–27 Apr)
| Task | Owner | Priority |
|------|-------|----------|
| Routes API (CRUD + geo queries) | BE | Critical |
| Seed route data in DB | BE | High |
| Route pins on map + interaction | FE1 | High |
| Route detail drawer | FE1 | High |
| Routes list screen + filters | FE2 | High |
| Route card component | UX | Medium |
| Route detail page | FE2 | High |
| TanStack Query integration | FS | High |
| Zustand global store | FS | High |
| Design route + run screens | UX | Medium |

### Week 3 — GPS Tracking & Profile (28 Apr – 4 May)
| Task | Owner | Priority |
|------|-------|----------|
| Geolocation API + position tracking | FE1 | Critical |
| Active run screen (mini-map) | FE1 | Critical |
| Route deviation logic (Turf.js) | FE1 | High |
| Save run API + statistics | BE | Critical |
| User profile API | BE | High |
| User profile screen | FE2 | High |
| Run history screen | FE2 | High |
| Stats + charts components | UX | Medium |
| Responsive design + mobile test | FS | High |
| Map performance optimization | FS | Medium |

### Week 4 — Challenges & Gamification (5–11 May)
| Task | Owner | Priority |
|------|-------|----------|
| DB schema challenges + scores | BE | High |
| Challenges API (list, accept, complete) | BE | High |
| Score + level calculation logic | BE | High |
| Challenges screen (list + filters) | FE2 | High |
| Challenge integration in active run | FE1 | High |
| Post-run summary screen | FE1 | High |
| Badge + score progress bar | UX | Medium |
| Challenge completion animations | UX | Low |
| E2E testing full run flow | FS | Critical |
| Error handling + loading states | FS | High |

### Week 5 — Polish & Deploy (12–15 May)
| Task | Owner | Priority |
|------|-------|----------|
| Critical backend bug fixing | BE | Critical |
| Map frontend bug fixing | FE1 | Critical |
| UI screens bug fixing | FE2 | Critical |
| UI polish + micro-interactions | UX | High |
| Production deploy + monitoring | FS | Critical |
| Demo + documentation | FS | Critical |

---

## MVP Scope (15 May checkpoint)

**In scope:**
- Full auth (register, login, logout, route protection)
- Interactive map with route pins
- Route detail with stats (difficulty, terrain, elevation, distance)
- GPS tracking during run with live mini-map
- Post-run summary with stats and comparison
- Routes list with filters
- Basic challenges system (view, accept, complete)
- Score and user level
- Personal profile with aggregate stats
- Installable PWA

**Out of scope (post-MVP):**
- Live user avatars on map (requires advanced Realtime)
- Voice guidance (browser mobile limitations)
- Full friends system
- "Near me" routes with auto-geolocation
- User-created routes
- Push notifications

---

## SAL — How to assess progress

When asked to produce a progress report (SAL), do the following:

1. List all git branches and recent commits per branch
2. For each role (FE1, FE2, BE, FS, UX), identify which Week 3 tasks have visible implementation in the codebase
3. Check integration points: do the FE components consume the BE APIs? Are Zustand stores connected to the UI? Are Turf.js helpers wired to the active run screen?
4. Flag any task that appears missing, incomplete, or not yet integrated
5. Produce a structured report with status per role: ✅ complete, 🔄 in progress, ❌ missing

---

## Critical Path

`DB schema` → `Routes API` → `GPS tracking` → `Save run API` → `Challenges API` → `E2E testing` → `Production deploy`

If any node in this chain is delayed, the entire timeline slips.

---

## Current Status

**Last updated:** 4 May 2026 — end of Week 3

### FS tasks completed (Weeks 1–3)

- **Week 1**: project setup (Vite + React + TS), Supabase + GitHub + Vercel config, PWA manifest + service worker baseline
- **Week 3**:
  - PWA: `vite-plugin-pwa` fully configured — OSM tiles CacheFirst 30 days / 500 entries, `theme_color #7F77DD`, SVG icon placeholders in `public/icons/`, Apple PWA meta tags, `viewport-fit=cover`
  - TanStack Query: `useRoutes` and `useRuns` hooks with distinct queryKeys (`['routes','all']`, `['runs', userId]`), barrel export at `src/hooks/index.ts`; `QueryProvider` correctly wrapping Router
  - Zustand stores: `useUserStore` — added `clearUser()`; `useRunStore` — added `currentRouteId`, `gpsTrack: number[][]`, `pauseCycles`, `addPosition()`; `pauseRun` increments `pauseCycles`; `addPoint` syncs `gpsTrack`
  - Responsive / mobile: `env(safe-area-inset-bottom)` on bottom nav, `min-h-[44px]` on NavLinks, `<main pb-20>` wrapper to prevent content hidden under fixed nav, `touch-action: pan-y` on map containers
  - Map performance: `ActiveRunMap` wrapped in `React.memo`, `routeLatLng`/`userLatLng` in `useMemo`

### Integration fixes applied 4 May 2026

| File | Fix |
|------|-----|
| `src/lib/saveRun.ts` | `tracciato_gps` now saves as GeoJSON (was WKT — incompatible with `Json` column type) |
| `src/lib/turfHelpers.ts` | Null guard on `routePath` in `deviationFromRoute` and `progressPercent` — safe with mock routes where `path: null` |
| `src/components/ActiveRunMap.tsx` | Null guard on `route.path` and `route.punto_partenza`; Milano fallback coordinates |
| `src/App.tsx` | Guard on `route.path` before rendering `ActiveRun` — shows "Percorso non disponibile" page if path is null; added `pb-20` content wrapper |
| `src/hooks/useRoutes.ts` | queryKey changed from `['routes']` to `['routes','all']` to avoid cache collision with `useFetchPercorsi` |
| `src/hooks/useGeolocation.ts` | Added `eslint-disable-next-line react-hooks/set-state-in-effect` on auto-start effect — legitimate GPS watch pattern, not a cascading render |

### Build status

- `npm run lint` — ✅ 0 errors
- `npm run build` — ✅ 0 TypeScript errors, `sw.js` + `manifest.webmanifest` generated
- Chunk size warning on the single JS bundle (Leaflet + Turf.js, ~643 KB) — expected, not blocking

### Reports

- [`docs/SAL_settimana3_verifica.md`](docs/SAL_settimana3_verifica.md) — technical end-of-week-3 status report (per-role task table, integration matrix, critical path)
- [`docs/report_team_settimana3.md`](docs/report_team_settimana3.md) — team-facing update (plain language, action items per role)

### Week 4 starts 5 May — what's opening

| Role | First tasks |
|------|------------|
| BE | DB schema for challenges + scores; challenges API (list, accept, complete); score/level logic |
| FE1 | Challenge integration in active run screen; post-run summary screen |
| FE2 | Challenges screen (list + filters) — **blocked until Login/Register and Routes list are implemented** |
| FS | E2E testing full run flow; error handling + loading states |
| UX | Badge component; score progress bar; challenge completion animation |

**Blockers entering Week 4:** BE migrations not committed; FE2 Login/Register not implemented; mock routes have `path: null` (FE1 fix pending).