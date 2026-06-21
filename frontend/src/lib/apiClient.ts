import type {
  DashboardSummary,
  Patient,
  PatientSummary,
  VitalSign,
  VitalSignInput,
} from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(response.status, body.error || "Algo deu errado", body.details);
  }

  return body as T;
}

function toQueryString(params: Record<string, string | number | boolean | undefined>) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "");
  if (entries.length === 0) return "";
  const search = new URLSearchParams(entries.map(([k, v]) => [k, String(v)]));
  return `?${search.toString()}`;
}

// --- Patients (proxied through Backend 1 to the Patients Service / Group G1) ---

export async function fetchPatients(search?: string): Promise<{ data: Patient[]; count: number }> {
  return request(`/patients${toQueryString({ search })}`);
}

export async function fetchPatient(id: string): Promise<{ data: Patient }> {
  return request(`/patients/${encodeURIComponent(id)}`);
}

// --- Vital signs ---

export async function createVitalSign(input: VitalSignInput): Promise<{ data: VitalSign }> {
  return request("/vital-signs", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export interface VitalSignFilters {
  patientId?: string;
  critical?: boolean;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

export async function fetchVitalSigns(
  filters: VitalSignFilters = {}
): Promise<{ data: VitalSign[]; count: number; limit: number; offset: number }> {
  const { critical, ...rest } = filters;
  return request(
    `/vital-signs${toQueryString({
      ...rest,
      critical: critical === undefined ? undefined : String(critical),
    })}`
  );
}

export async function fetchVitalSignsForPatient(
  patientId: string,
  filters: Omit<VitalSignFilters, "patientId"> = {}
): Promise<{
  data: VitalSign[];
  count: number;
  limit: number;
  offset: number;
  summary: PatientSummary;
}> {
  const { critical, ...rest } = filters;
  return request(
    `/vital-signs/patient/${encodeURIComponent(patientId)}${toQueryString({
      ...rest,
      critical: critical === undefined ? undefined : String(critical),
    })}`
  );
}

export async function deleteVitalSign(id: number): Promise<void> {
  await request(`/vital-signs/${id}`, { method: "DELETE" });
}

// --- Dashboard ---

export async function fetchDashboardSummary(): Promise<{ data: DashboardSummary }> {
  return request("/dashboard/summary");
}
