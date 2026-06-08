# Katautan

A daily word-grouping puzzle for the Indonesian market — find the _tautan_ (the
link) between words and sort 16 into 4 hidden groups of 4. NYT Connections, but
culturally Indonesian. Mobile-first PWA, **no login required**. The name is a play
on _kata_ (word) + _tautan_ (link).

![icon](public/icons/icon-192.png)

## Features

- 🎯 Daily 4×4 puzzle, 4 groups × 4 words, 4 mistakes allowed.
- 🟨🟩🟦🟪 Difficulty tiers: Mudah / Sedang / Sulit / Rumit.
- 💾 Stats, streaks, and a per-day lock persisted in `localStorage` (no account).
- 📤 Spoiler-free Wordle-style share grid (Web Share API + clipboard fallback).
- 🌗 Light/dark mode (system-aware + manual toggle) and a colorblind mode.
- 📱 Installable PWA; the already-loaded puzzle keeps working offline.
- 🕛 New puzzle every midnight **WIB (Asia/Jakarta, UTC+7)** — server-computed.
- 📊 Optional anonymous play analytics via Supabase.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. **It runs with zero configuration** — without Supabase
credentials it serves the bundled sample puzzle, so you can play immediately.

## Environment variables

Copy `.env.local.example` → `.env.local` and fill in your Supabase project values.
Only needed to serve puzzles from the database and log analytics.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Anon key — used by `/api/plays` to insert anonymous results |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Server reads of today's puzzle + the seed script. Never exposed to the browser. |
| `NEXT_PUBLIC_SITE_URL` | public (optional) | Overrides the link used in the share text |

## Supabase setup

1. **Create the schema.** In the Supabase dashboard → SQL Editor, paste and run
   [`supabase/schema.sql`](supabase/schema.sql). It creates the `puzzles` and
   `plays` tables and applies Row Level Security:
   - `puzzles`: no direct anon/public access. The browser never queries it — the
     Next.js server reads **today's published row** with the service-role key
     (which bypasses RLS) and returns only that row, so tomorrow's answers can't
     be scraped via the anon key.
   - `plays`: anonymous `INSERT` only (no PII, no read), with `mistakes`
     constrained to 0–4.

2. **Seed puzzles.** Author days in [`scripts/puzzles.json`](scripts/puzzles.json),
   then:

   ```bash
   npm run seed                  # seeds scripts/puzzles.json
   npm run seed path/to/file.json
   ```

   The script validates structure (4 groups, 4 unique words each, difficulties
   1–4) and upserts by `puzzle_date`. Only rows with `"is_published": true` are
   served. The puzzle whose `puzzle_date` equals today (WIB) is the one players
   get.

### Puzzle JSON shape

```json
[
  {
    "puzzle_date": "2026-06-09",
    "is_published": true,
    "groups": [
      { "difficulty": 1, "name": "Hari dalam seminggu", "words": ["SENIN", "SELASA", "RABU", "KAMIS"] },
      { "difficulty": 2, "name": "Alat musik tradisional", "words": ["ANGKLUNG", "GAMELAN", "KENDANG", "SASANDO"] },
      { "difficulty": 3, "name": "Klub sepak bola Indonesia", "words": ["PERSIB", "PERSIJA", "AREMA", "PSIS"] },
      { "difficulty": 4, "name": "NASI ___", "words": ["GORENG", "UDUK", "KUNING", "PADANG"] }
    ]
  }
]
```

**Authoring tip:** make difficulty 4 (🟪 Rumit) a wordplay / shared-prefix group
(e.g. `NASI ___`) and plant cross-category traps — words that _look_ like they
belong to another group. That overlap is the fun.

## PWA / icons

- Manifest: [`public/manifest.webmanifest`](public/manifest.webmanifest).
- Service worker: [`public/sw.js`](public/sw.js) — precaches the app shell,
  uses network-first for the page (the HTML embeds today's puzzle, so it's
  available offline once loaded), and never caches `/api/*`.
- The SW only registers in **production** builds (it interferes with dev HMR).
  To verify install/offline locally:

  ```bash
  npm run build && npm run start
  ```

  Then in Chrome DevTools → Application, check Manifest and Service Workers, and
  use "Add to Home screen" on Android.
- Icons are generated with no external deps:

  ```bash
  node scripts/gen-icons.mjs
  ```

## Project structure

```
src/
  app/
    layout.tsx           # root layout, no-FOUC theme script, PWA metadata
    page.tsx             # server component: fetches today's puzzle (WIB)
    icon.png             # app-router favicon
    api/plays/route.ts   # POST anonymous play results
    globals.css
  components/
    GameClient.tsx       # client shell: providers, header, modals
    GameBoard.tsx        # the board + game wiring
    WordTile, SolvedRow, Controls, MistakesDots
    Header, ThemeToggle, Modal
    ResultModal, ShareGrid, NextPuzzleCountdown
    StatsModal, HowToPlayModal
    ServiceWorkerRegistrar, AdSlot
  lib/
    types.ts             # Puzzle / Group / Difficulty types
    constants.ts         # difficulty palette + labels + symbols
    puzzle.ts            # sample puzzle + pure game helpers
    puzzle-server.ts     # getTodayPuzzle() (server, WIB, Supabase + fallback)
    useBenangMerah.ts    # the game state hook
    storage.ts           # localStorage: stats, streak, daily progress
    date.ts              # WIB date helpers (shared server/client)
    share.ts             # spoiler-free share text + Web Share / clipboard
    analytics.ts         # fire-and-forget play logger
    settings.tsx         # colorblind mode context
    supabase/server.ts   # service-role client factory (server only)
scripts/
  puzzles.json           # seed content (4 sample days)
  seed.ts                # upsert puzzles into Supabase
  gen-icons.mjs          # PWA icon generator
supabase/
  schema.sql             # tables + RLS
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run seed` | Seed puzzles into Supabase |

## v1 non-goals

No accounts, no ads (an empty `<AdSlot />` placeholder marks where a banner
would go), no leaderboards/multiplayer, no in-app puzzle editor, no native app.
