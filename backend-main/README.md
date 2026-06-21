# Patient Monitoring - Main Backend (Backend 1)

Node.js + Express + PostgreSQL service for the Patient Monitoring (IoT /
Vital Signs) system. It registers vital sign measurements, automatically
flags readings that fall outside normal ranges, exposes measurement
history, and integrates with three other services:

- **Consumes** the Patients Service (Group G1) to validate a patient before
  any measurement is stored. In this project that service is the included
  mock backend (`../backend-patients-mock`).
- **Provides** data to the Medical Records Service (Group G5) to help
  compose a patient's clinical history.
- **Provides** data to the Appointments Service (Group G4) to support
  clinical decision-making during appointments.

## Requirements

- Node.js 18+
- PostgreSQL 13+ (a local install or any managed instance)
- The Patients Mock Service running (see `../backend-patients-mock`)

## Setup

```bash
npm install
cp .env.example .env
# edit .env with your PostgreSQL credentials and the Patients Service URL
npm start
```

On startup the server connects to PostgreSQL and automatically creates every
table it needs with `CREATE TABLE IF NOT EXISTS` - there is no separate
migration step to run. You should see:

```
[main-service] Checking/creating database tables...
[db] Schema check complete - all tables are present.
Patient Monitoring Main Service listening on port 4000
```

For local development with auto-restart on file changes:

```bash
npm run dev
```

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP port | `4000` |
| `DATABASE_URL` | Full Postgres connection string. Takes precedence over the `PG*` vars below if set | _(empty)_ |
| `PGHOST` / `PGPORT` / `PGUSER` / `PGPASSWORD` / `PGDATABASE` | Discrete Postgres connection settings, used when `DATABASE_URL` is empty | `localhost` / `5432` / `postgres` / `postgres` / `patient_monitoring` |
| `PGSSL` | Set to `true` if your Postgres provider requires SSL | `false` |
| `PATIENTS_SERVICE_URL` | Base URL of the Patients Service (Backend 2) | `http://localhost:4001/api` |
| `PATIENTS_SERVICE_TIMEOUT_MS` | Timeout for calls to the Patients Service | `5000` |
| `CORS_ORIGIN` | Comma-separated list of origins allowed to call this API | `http://localhost:5173` |

## Database schema

Two tables are created automatically:

- **`patients_cache`** - a local read-model of patients fetched from the
  Patients Service. It is never written to directly; it's only ever
  populated after a successful validation call to the Patients Service.
  This gives `vital_signs` a real foreign key and lets the dashboard and
  integration endpoints read patient info without an extra network hop on
  every request.
- **`vital_signs`** - one row per recorded measurement, including the
  computed status for each parameter, the overall status, the `is_critical`
  flag, and a JSON array of alerts.

## Indicator analysis

Each reading is classified against simplified, illustrative clinical
reference ranges in `src/utils/vitalSignsAnalyzer.js`:

- **Blood pressure** - normal, elevated/stage 1 ("attention"), or stage
  2/hypertensive crisis and severe hypotension ("critical").
- **Temperature** - normal, fever/low body temperature ("attention"), or
  high fever/hypothermia ("critical").
- **Heart rate** - normal, tachycardia/bradycardia ("attention"), or severe
  tachycardia/bradycardia ("critical").

The overall status of a reading is the worst of the three. These thresholds
are intentionally simplified for a demo system and are not a substitute for
clinical judgment.

## API reference

All routes are mounted under `/api`.

### Health

- `GET /api/health` - reports service and database status.

### Patients (proxy to the Patients Service)

- `GET /api/patients?search=&active=` - list patients.
- `GET /api/patients/:id` - get one patient.

### Vital signs

- `POST /api/vital-signs` - register a measurement. Body:

  ```json
  {
    "patientId": "P001",
    "systolicPressure": 120,
    "diastolicPressure": 80,
    "temperature": 36.8,
    "heartRate": 72,
    "measuredAt": "2026-06-16T22:00:00.000Z",
    "notes": "optional"
  }
  ```

  `measuredAt` and `notes` are optional. The patient is validated against
  the Patients Service first; the request fails with `404` if the patient
  doesn't exist, or `422` if the patient is inactive.

- `GET /api/vital-signs?patientId=&critical=&from=&to=&limit=&offset=` -
  measurement history with optional filters.
- `GET /api/vital-signs/patient/:patientId` - history scoped to one patient,
  plus aggregate `summary` stats.
- `GET /api/vital-signs/:id` - a single record.
- `DELETE /api/vital-signs/:id` - remove a record.

### Dashboard

- `GET /api/dashboard/summary` - totals, critical count, last-24h count,
  and the most recent critical/normal readings.

### Integrations (provided to other groups)

- `GET /api/integrations/medical-records/patients/:patientId` - for Group
  G5. Returns the patient, their full vital signs history (paginated), and
  summary statistics, ready to fold into a clinical history document.
- `GET /api/integrations/appointments/patients/:patientId/latest` - for
  Group G4. Returns the patient, their most recent reading, the current
  overall risk status, and recent critical alerts - a compact snapshot
  meant to be pulled up during a scheduled appointment.

## Project structure

```
src/
  config/        env loading, the PostgreSQL pool, and automatic table creation
  controllers/   request handlers
  middleware/    error handling
  repositories/  SQL access, isolated from the controllers
  routes/        Express routers
  services/      the HTTP client that consumes the Patients Service
  utils/         indicator analysis + small helpers
  app.js         Express app wiring
  server.js      entrypoint - runs migrations, then starts listening
```
