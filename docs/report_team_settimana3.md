# Hiko — Aggiornamento di fine Settimana 3
**Data:** 4 maggio 2026
**Da:** Full-stack / DevOps
**A:** Team Hiko

---

## Come siamo messi

La parte tecnica core dell'app funziona: puoi aprire Hiko, vedere la mappa con i percorsi, avviare una corsa, ricevere il GPS in tempo reale e vedere se esci dal percorso. FE1 e FS hanno chiuso tutti i loro task questa settimana.

Il problema è che siamo a 11 giorni dalla deadline e tre ruoli su cinque non hanno ancora consegnato nulla. Le pagine UI sono vuote, il database non è nel repo, i componenti grafici non esistono. Se la situazione non cambia entro mercoledì, la Settimana 4 parte già in ritardo.

---

## Cosa è stato completato questa settimana

**FE1 (Cristian)**
- Tracking GPS in tempo reale con filtro rumore e gestione permessi
- Schermata corsa attiva: mappa live, timer, statistiche, avviso fuori percorso, riepilogo finale
- Calcoli Turf.js: deviazione dal percorso, progresso %, passo, velocità

**FS (DevOps)**
- App installabile come PWA su iPhone/Android, con tile OpenStreetMap cached offline per 30 giorni
- Hook `useRoutes` e `useRuns` pronti per FE2 (basta importarli e usarli)
- Store Zustand aggiornato con tutti i dati della corsa
- Layout mobile corretto: safe area iPhone, bottoni accessibili, nessun contenuto nascosto dalla barra di navigazione
- Mappa ottimizzata: nessun re-render inutile durante il tracking GPS
- Risolti 6 bug di integrazione, build e lint puliti

---

## Cosa manca ancora

Questi sono i blocchi che impediscono di iniziare la Settimana 4:

- **Login e registrazione** non funzionano — gli utenti non possono accedere all'app
- **Schema database** non è nel repository — non sappiamo se le tabelle esistono su Supabase
- **Lista percorsi, profilo, storico corse** sono pagine vuote con solo un titolo
- **Nessun componente grafico** per mostrare statistiche e progressi

---

## Azioni richieste — leggete la vostra sezione

### 👤 FE1

1. **Aggiungi un tracciato ai percorsi mock** in `src/hooks/useFetchPercorsi.ts` — i 6 percorsi hanno `path: null` e la schermata corsa mostra la mappa vuota. Basta una linea retta tra partenza e arrivo in formato GeoJSON. Se non sai come farlo, chiedimi.

2. **Testa il flusso completo** su telefono reale appena BE carica le tabelle: apri un percorso → avvia corsa → cammina 100 metri → termina → verifica che la corsa si salvi.

3. Sei a posto per la Settimana 4 — preparati a integrare le sfide nella schermata corsa attiva (`ActiveRun.tsx`).

### 👤 FE2

1. **Login e registrazione** sono la priorità assoluta — implementa i form in `src/pages/Login.tsx` e `src/pages/Register.tsx` con Supabase Auth. Senza questo nessuno può usare l'app. Il client Supabase è già configurato in `src/lib/supabase.ts`.

2. **Lista percorsi** (`src/pages/Routes.tsx`) — l'hook `useFetchPercorsi` è già pronto, basta importarlo e mostrare i dati. È 1-2 ore di lavoro e sblocca la navigazione principale.

3. **Storico corse** (`src/pages/RunHistory.tsx`) — l'hook `useRuns(userId)` è già pronto in `src/hooks/index.ts`, importalo e mostra la lista. Niente grafici per ora, solo la lista con data e distanza.

### 👤 BE

1. **Schema database nel repo** — questa è la priorità critica. Metti i file SQL in `supabase/migrations/`. Almeno le tabelle `profiles`, `routes`, `runs`. Senza questo, se qualcuno clona il repo o Supabase va in reset, perdiamo tutto.

2. **Conferma che le tabelle esistono su Supabase Cloud** — mandami un messaggio con "sì le tabelle ci sono" o "no devo crearle". Il codice frontend è pronto, non sappiamo solo se il DB è configurato.

3. **Carica almeno 2-3 percorsi reali** nella tabella `routes` con il tracciato GPS (campo `path` come GeoJSON LineString) — serve per testare il flusso corsa su dati veri invece dei mock.

### 👤 UX

1. **Definisci i colori e i bottoni base** come variabili Tailwind in `src/index.css` o in un file di config — senza questo FE2 implementerà le pagine con stili diversi che andremo a rifare.

2. **Componente grafico per le statistiche** — serve per la schermata profilo e lo storico corse della Settimana 4. Anche un grafico semplice a barre per le distanze settimanali va bene come punto di partenza.

3. **Controlla il design su mobile** (375px, iPhone SE) — le pagine attualmente non hanno stile UX. Prima che FE2 implementi tutto, comunica almeno colori, font size e spaziature da usare.

---

## Cosa inizia da domani — Settimana 4

Il Gantt prevede questi task per la prossima settimana:

| Chi | Task |
|-----|------|
| BE | Schema sfide e punteggi nel DB; API lista sfide, accetta, completa; logica calcolo punteggio e livello |
| FE1 | Integrazione sfide nella schermata corsa attiva; schermata riepilogo post-corsa |
| FE2 | Schermata sfide (lista + filtri); integrazione in profilo utente |
| FS | Test E2E flusso corsa completo; gestione errori e stati di caricamento |
| UX | Badge e barra progresso punteggio; animazioni completamento sfida |

**Attenzione:** questi task presuppongono che Login, Schema DB e Lista percorsi siano già funzionanti. Se partiamo dalla Settimana 4 con questi blocchi aperti, slittiamo.

---

## Reminder

- Feature freeze: **12 maggio** — da lì solo bug fix e deploy
- Deadline checkpoint: **15 maggio**
- Daily standup ogni mattina: cosa ho fatto / cosa faccio / ho blocchi?

---
*Hiko — Piano di lavoro aggiornato disponibile in Hiko_GanttDiagram.html*
