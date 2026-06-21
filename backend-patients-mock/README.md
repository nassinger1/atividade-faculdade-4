# Patients Mock Service (Backend 2 / Group G1 stand-in)

A minimal Express server that returns mocked patient data. It stands in for
Group G1's real Patients Service so the Main Patient Monitoring backend has
something concrete to validate patients against over HTTP.

No database is used - patient records live in memory in
`src/data/patients.js`.

## Requirements

- Node.js 18+

## Setup

```bash
npm install
cp .env.example .env
npm start
```

The server starts on `http://localhost:4001` by default (see `.env`).

For local development with auto-restart on file changes:

```bash
npm run dev
```

## Environment variables

| Variable      | Description                                          | Default |
|---------------|-------------------------------------------------------|---------|
| `PORT`        | Port the server listens on                            | `4001`  |
| `CORS_ORIGIN` | Comma-separated list of origins allowed to call the API | `http://localhost:4000,http://localhost:5173` |

## API

### `GET /api/health`

Health check.

### `GET /api/patients`

Lists all patients. Optional query params:

- `search` - matches against name, document ID, or patient ID (case-insensitive)
- `active` - `true` or `false`, filters by active status

```json
{ "data": [ { "id": "P001", "name": "Maria Oliveira Santos", "...": "..." } ], "count": 10 }
```

### `GET /api/patients/:id`

Returns a single patient, or `404` if the ID does not exist.

```json
{ "data": { "id": "P001", "name": "Maria Oliveira Santos", "active": true, "...": "..." } }
```

## Patient shape

```ts
{
  id: string;
  name: string;
  documentId: string;
  birthDate: string;       // YYYY-MM-DD
  gender: "male" | "female" | "other";
  bloodType: string;
  phone: string;
  email: string;
  active: boolean;          // false = discharged / inactive, fails validation upstream
  primaryCondition: string;
  allergies: string[];
}
```

The dataset includes 10 patients, two of which (`P008`, `P010`) are marked
`active: false` so you can exercise the "patient is not active" validation
path in the Main backend.
