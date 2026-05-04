# SAL — Hiko | Verifica fine Settimana 3 | 4 maggio 2026

## Stato generale

**Semaforo: 🔴 ROSSO**

FE1 e FS hanno consegnato tutti i task della Settimana 3. I restanti tre ruoli (FE2, BE, UX) non hanno prodotto alcun commit nell'intera settimana: le pagine UI sono stub vuoti, il database non ha uno schema SQL versionato, e i componenti grafici non esistono. Con 11 giorni al checkpoint del 15 maggio, la pipeline è bloccata su più nodi in parallelo.

---

## Avanzamento per ruolo

### FE1 — Frontend Mappe
*(Cristian Colombo — 2 commit: 9b4afdb, 7f9212b — 1 maggio 2026)*

| Task Settimana 3 | Stato | Note |
|------------------|-------|------|
| Geolocation API + tracking posizione | ✅ | `useGeolocation.ts` completo: `watchPosition`, filtro rumore 3 m, Permissions API, haversine inline |
| Schermata corsa attiva (mini-mappa) | ✅ | `ActiveRun.tsx` completo: start/pause/resume/finish, timer, sync GPS→store, `ActiveRunMap`, `RunStats`, `RunSummaryDrawer`, `OffRouteBanner` |
| Logica deviazione percorso (Turf.js) | ✅ | `turfHelpers.ts` completo: `deviationFromRoute`, `progressPercent`, `paceMinPerKm`, `averageSpeedKmh`, `formatPace`, `formatDuration` — null-safe dopo fix FS |

**Blocco aperto FE1:** i 6 percorsi mock in `useFetchPercorsi.ts` hanno `path: null`. La schermata corsa si apre senza crashare (null guard FS), ma mostra la mappa senza tracciato e il progresso resta 0%. Finché BE non popola la tabella `routes`, FE1 deve aggiungere un path GeoJSON minimale ai mock.

---

### FE2 — Frontend UI
*(0 commit)*

| Task Settimana 3 | Stato | Note |
|------------------|-------|------|
| Schermata profilo utente | ❌ | `Profile.tsx` — 7 righe, nessun dato, nessun hook |
| Schermata storico corse | ❌ | `RunHistory.tsx` — 7 righe, nessun dato, nessun hook |

**Fuori scope Settimana 3 ma critici per Settimana 4:**
- `Routes.tsx` — stub (7 righe), la lista percorsi non esiste
- `RouteDetail.tsx` — stub (11 righe), mostra solo l'ID dall'URL
- `Login.tsx` / `Register.tsx` — stub (12 righe), nessuna integrazione Supabase Auth → **gli utenti non possono loggarsi**

---

### BE — Backend
*(0 commit)*

| Task Settimana 3 | Stato | Note |
|------------------|-------|------|
| API salvataggio run + statistiche | ❌ | `supabase/migrations/` vuota. `saveRun.ts` (FS) scrive su tabella `runs` che potrebbe non esistere su Supabase Cloud |
| API profilo utente | ❌ | `supabase/migrations/` vuota. `useAuth.ts` legge da tabella `profiles` che potrebbe non esistere |

**Problema critico:** l'intero schema DB non è versionato nel repo. I tipi TypeScript in `database.ts` descrivono la struttura attesa ma non c'è evidenza che le tabelle esistano su Supabase Cloud. Se un nuovo membro clona il repo, non ha modo di ricreare il DB.

---

### FS — Full-stack / DevOps
*(Mazzo-007 — 3 commit: cb9481b, e3af658, 96323c9 — 4 maggio 2026)*

| Task Settimana 3 | Stato | Note |
|------------------|-------|------|
| PWA setup | ✅ | VitePWA con OSM CacheFirst 30 giorni / 500 tile, `theme_color #7F77DD`, icone SVG placeholder, meta tag Apple PWA, `viewport-fit=cover` |
| TanStack Query integration | ✅ | `QueryProvider` correttamente wrappato, `useRoutes` / `useRuns` con queryKey distinti, barrel export `hooks/index.ts` |
| Zustand store globale | ✅ | `useUserStore`: aggiunto `clearUser()`. `useRunStore`: aggiunti `currentRouteId`, `gpsTrack: number[][]`, `pauseCycles`, `addPosition()` |
| Responsive design + mobile test | ✅ | `env(safe-area-inset-bottom)` su bottom nav, `min-h-[44px]` su NavLink, wrapper `pb-20` per contenuto sotto nav fissa, `touch-action: pan-y` su mappe |
| Ottimizzazione performance mappa | ✅ | `ActiveRunMap` in `React.memo`, `routeLatLng` / `userLatLng` in `useMemo` — nessun re-render inutile durante tracking GPS |

**Fix di integrazione applicati oggi:** `saveRun` usa GeoJSON (non WKT) per `tracciato_gps`; null guard in `turfHelpers.deviationFromRoute` e `progressPercent`; null guard in `ActiveRunMap` per `route.path` e `route.punto_partenza`; guard su `route.path` in `ActiveRunPage` con pagina di errore; fix collisione queryKey `useRoutes`/`useFetchPercorsi`; lint error `react-hooks/set-state-in-effect` in `useGeolocation.ts` risolto.

---

### UX — UI/UX
*(0 commit)*

| Task Settimana 3 | Stato | Note |
|------------------|-------|------|
| Componenti statistiche + grafici | ❌ | Nessun componente chart nel codebase. `RunStats.tsx` (FE1) mostra dati testuali in griglia, nessun grafico |

**Nessun commit UX dall'inizio del progetto.** Il design system (token Tailwind, componenti Shadcn) non è presente. Le pagine usano classi Tailwind inline senza sistema condiviso.

---

## Integrazioni critiche

| Punto di integrazione | Stato | Azione richiesta |
|-----------------------|-------|-----------------|
| `useGeolocation` → `useRunStore` → `ActiveRun` | ✅ | Nessuna — flusso end-to-end connesso |
| `turfHelpers` → `ActiveRun` (deviazione + progresso) | ✅ | FE1 deve aggiungere path GeoJSON ai mock per testare il flusso completo |
| `saveRun` → Supabase `runs` table | 🔄 | BE deve confermare che la tabella `runs` esiste su Supabase Cloud e committare la migration |
| `useAuth` → Supabase `profiles` table | 🔄 | BE deve confermare che la tabella `profiles` esiste e committare la migration |
| BE schema → FE2 schermata profilo | ❌ | Entrambi i lati mancanti — BE: migration + dati; FE2: implementazione pagina |
| BE schema → FE2 storico corse | ❌ | Entrambi i lati mancanti — BE: migration + dati; FE2: `useRuns` hook già pronto (FS), FE2 deve solo consumarlo |
| Auth (Login/Register) → utente loggato | ❌ | FE2 deve implementare i form Supabase Auth — senza questo nessuna pagina protetta è raggiungibile |

---

## Percorso critico

```
Schema DB → Routes API → GPS tracking → Save run API
```

| Nodo | Stato | Note |
|------|-------|------|
| Schema DB | 🔄 | Tipi TypeScript definiti, ma `supabase/migrations/` vuota. Schema potrebbe esistere su Cloud ma non è versionato né riproducibile |
| Routes API | 🔄 | Frontend legge da Supabase con fallback mock. Se la tabella `routes` esiste su Cloud, funziona. Altrimenti sempre mock (con `path: null`) |
| GPS tracking | ✅ | `useGeolocation` + `useRunStore` + `ActiveRun` completamente funzionanti |
| Save run API | 🔄 | `saveRun.ts` corretto (GeoJSON, campi allineati). Dipende dall'esistenza della tabella `runs` su Supabase Cloud |

**Il percorso critico ha due nodi verificabili solo se BE conferma lo stato di Supabase Cloud.** Il codice frontend è pronto su tutta la catena.

---

## Rischi per Settimana 4

**Rischio 1 — FE2 parte da zero su 4 pagine con dipendenze BE non confermate** *(impatto: alto)*
La Settimana 4 richiede sfide, gamification e post-run summary, che si appoggiano su profilo utente e storico corse. FE2 deve implementare 4 pagine (Profilo, Storico, Lista percorsi, Dettaglio percorso) + 2 form Auth prima di poter lavorare sui task della Settimana 4. Se BE non ha le tabelle pronte, FE2 non può testare nulla.

**Rischio 2 — Schema DB non versionato blocca l'integrazione di tutto il team** *(impatto: critico)*
Senza migration SQL nel repo, ogni deploy su un nuovo ambiente (Vercel preview, clone del repo) riparte da zero. Se Supabase Cloud viene resettato o un membro deve riconfigurare l'ambiente, il lavoro si ferma. BE deve committare le migration prima di qualsiasi altro task.

**Rischio 3 — Un solo contributor attivo su 5 ruoli** *(impatto: critico)*
Tutto il codice funzionante è stato prodotto da 2 persone (FE1 + FS). Se questo pattern continua nella Settimana 4, il team non consegnerà le feature di gamification e challenges richieste dal checkpoint. La Settimana 4 ha 6 task ad alta priorità che richiedono FE1, FE2 e BE in parallelo.

---

## Task aperti da chiudere prima di iniziare Settimana 4

Ordine di priorità:

1. **[BE — oggi/domani]** Committare le migration SQL in `supabase/migrations/` — almeno `profiles`, `routes`, `runs`. Senza questo nessun altro può testare integrazione reale.

2. **[FE2 — oggi/domani]** Implementare `Login.tsx` e `Register.tsx` con Supabase Auth — senza autenticazione funzionante nessuna pagina protetta è raggiungibile da un utente reale.

3. **[FE1 — domani]** Aggiungere path GeoJSON valido ai mock in `useFetchPercorsi.ts` — linea retta tra `punto_partenza` e `punto_arrivo` basta. Sblocca il test end-to-end del flusso corsa.

4. **[FE2 — entro 6 maggio]** Implementare `Routes.tsx` con lista da `useFetchPercorsi` (hook già pronto) — 1-2 ore di lavoro, sblocca la navigazione principale.

5. **[FE2 — entro 6 maggio]** Implementare `RunHistory.tsx` con `useRuns(user.id)` (hook già pronto in `hooks/index.ts`) — lista semplice senza grafici.

6. **[UX — entro 6 maggio]** Definire almeno i token colore e le varianti dei bottoni in Tailwind — senza questo le pagine FE2 useranno stili inconsistenti che dovranno essere rifatti.

7. **[BE — entro 6 maggio]** Seed della tabella `routes` con almeno 2-3 percorsi reali con `path` GeoJSON valido — sblocca il test del flusso corsa su dati reali.
