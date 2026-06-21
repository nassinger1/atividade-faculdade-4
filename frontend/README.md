# Patient Monitoring - Frontend

A Vite + React + TypeScript dashboard for the Patient Monitoring system,
styled with CSS Modules in a dark, border-free, shadow-free theme set in
Inter.

## Requirements

- Node.js 18+
- The Main backend running (see `../backend-main`), which in turn needs the
  Patients Mock Service running (see `../backend-patients-mock`)

## Setup

```bash
npm install
cp .env.example .env
# edit .env if your Main backend isn't on the default URL
npm run dev
```

Open `http://localhost:5173`.

To build for production:

```bash
npm run build
npm run preview   # serve the production build locally
```

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the Main backend's API | `http://localhost:4000/api` |

## Pages

- **Dashboard** - live totals (patients monitored, measurements, critical
  alerts, readings in the last 24h), a critical alerts panel, and recent
  activity.
- **Register vital signs** - pick a patient (validated server-side against
  the Patients Service), enter blood pressure, temperature and heart rate,
  and see a live indicator-analysis preview before saving.
- **History** - the full measurement history, filterable by patient and by
  critical-only, with pagination.
- **Patients** - patient identity and demographics consumed from the
  Patients Service, with a search box and a shortcut into that patient's
  history.

## Design notes

- Font: Inter, self-hosted via `@fontsource/inter` (no external font
  request at runtime).
- Theme: dark surfaces built from background-color contrast only - no
  `border` or `box-shadow` is used anywhere in the stylesheet (rounded
  corners via `border-radius` are used for shape, which is a separate CSS
  property from `border`).
- The animated heartbeat trace under the top bar is the app's signature
  visual element. It turns from calm teal to red whenever there's at least
  one active critical alert in the system, so it doubles as a live status
  indicator rather than pure decoration.
- Status colors (normal/attention/critical) are consistent everywhere a
  reading's status appears: as a badge, a dashboard stat, or a table row
  highlight.

## Project structure

```
src/
  components/
    layout/    Sidebar, AppShell, PageHeader, PulseDivider
    ui/        Button, StatusBadge, StatCard, EmptyState/LoadingState/ErrorState
  lib/
    apiClient.ts        typed fetch wrapper around the Main backend's API
    types.ts             shared TypeScript types
    vitalsClassifier.ts   client-side mirror of the backend's indicator analysis, used only for the live form preview
    formatters.ts         date/age formatting helpers
  pages/
    Dashboard/
    Register/
    History/
    Patients/
  styles/
    tokens.css   design tokens (color, type, spacing)
    global.css   resets and base typography
```
