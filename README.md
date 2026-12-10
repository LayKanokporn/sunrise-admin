# Sunrise Admin

[![CI](https://github.com/LayKanokporn/sunrise-admin/actions/workflows/ci.yml/badge.svg)](https://github.com/LayKanokporn/sunrise-admin/actions/workflows/ci.yml)

![React](https://img.shields.io/badge/React_18-61dafb?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite_5-646cff?logo=vite&logoColor=white) ![Vitest](https://img.shields.io/badge/tested_with-Vitest-6e9f18?logo=vitest&logoColor=white)

Order management dashboard for a small cake cafe (Sunrise Cake Cafe). Admins use it inside LINE (LIFF) or in a browser to see what to bake, what to ship, and what is unpaid. It is in daily use by the cafe team.

Thai version: [README.th.md](README.th.md)

## Features

- **Kanban:** four columns (to make, ready to ship, shipping, delivered) with a day picker
- **Calendar:** 7-day grid; click a day to see its orders
- **Production:** menu items to bake for today, tomorrow, 3 days, 7 days
- **KPI, Team, Timeline, Audit log:** monthly stats, a team board, per-order edit history, and who changed what
- **Order actions:** paid / unpaid, urgent, status, notes, add or remove items, cancel with undo, announce to the LINE group
- **Search and customer profile** across all orders
- **Mobile-first:** pull-to-refresh, haptic feedback, offline banner, density toggle, pinned orders
- **Admin-only:** the LINE user id is checked by the Apps Script backend against an admin list

## Tech stack

| Area | Choice |
|---|---|
| UI | React 18, Tailwind CSS 3, lucide-react |
| Data fetching | TanStack Query (cache, refetch, polling every 30s) |
| Auth | LINE LIFF (`@line/liff`) |
| Backend | Google Apps Script web app over Google Sheets |
| Build / host | Vite 5, Vercel |
| Quality | TypeScript (strict) for `src/lib`, Vitest + jsdom, GitHub Actions |

State split: server state lives in TanStack Query; small client state (toasts, preferences) uses tiny module-level stores with a React hook, persisted to `localStorage`.

## Run locally

```bash
npm install
cp .env.example .env.local     # set VITE_LIFF_ID and VITE_API_URL
npm run dev
```

Set `VITE_USE_MOCK=true` to run against built-in mock data with no backend.

| Script | What it does |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest, one run |
| `npm run build` | Production build |

CI runs typecheck, test and build on every push to `main` and every pull request.

## Project layout

```
src/
  components/   cards, modals, bars, toasts
  pages/        Kanban, Calendar, Production, KPI, Team, Timeline, AuditLog
  lib/          api, auth, prefs, toast, displayName, haptic, mock (+ tests)
```

## Status of the TypeScript migration

`src/lib` is being moved to TypeScript first, because every page depends on it. Done: `api`, `auth`, `displayName`, `haptic`, `prefs`, `mock`, `toast`, `useOrderActions`, `usePullToRefresh`. Remaining: components and pages.

## Security note

`VITE_*` values are bundled into the client, so the API URL is public. Write endpoints are protected by an admin check inside the Apps Script, not by hiding the URL.
