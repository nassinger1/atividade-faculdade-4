export type VitalStatus = "normal" | "attention" | "critical";

export interface Patient {
  id: string;
  name: string;
  documentId?: string;
  birthDate?: string;
  gender?: string;
  bloodType?: string;
  active: boolean;
  primaryCondition?: string;
  phone?: string;
  email?: string;
  allergies?: string[];
  lastSyncedAt?: string;
}

export interface VitalSignAlert {
  parameter: "bloodPressure" | "temperature" | "heartRate";
  status: VitalStatus;
  reason: string | null;
}

export interface VitalSign {
  id: number;
  patientId: string;
  patientName: string;
  systolicPressure: number;
  diastolicPressure: number;
  temperature: number;
  heartRate: number;
  measuredAt: string;
  bloodPressureStatus: VitalStatus;
  temperatureStatus: VitalStatus;
  heartRateStatus: VitalStatus;
  overallStatus: VitalStatus;
  isCritical: boolean;
  alerts: VitalSignAlert[];
  notes: string | null;
  createdAt: string;
}

export interface VitalSignInput {
  patientId: string;
  systolicPressure: number;
  diastolicPressure: number;
  temperature: number;
  heartRate: number;
  measuredAt?: string;
  notes?: string;
}

export interface PatientSummary {
  totalRecords: number;
  criticalRecords: number;
  firstRecordedAt: string | null;
  lastRecordedAt: string | null;
  averages: {
    systolicPressure: number | null;
    diastolicPressure: number | null;
    temperature: number | null;
    heartRate: number | null;
  };
}

export interface DashboardSummary {
  totalPatientsMonitored: number;
  totalMeasurements: number;
  criticalCount: number;
  last24hCount: number;
  recentCritical: VitalSign[];
  recentMeasurements: VitalSign[];
}

export interface ApiErrorBody {
  error: string;
  details?: unknown;
}
