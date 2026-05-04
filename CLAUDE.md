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
