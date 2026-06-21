import type { VitalStatus } from "./types";

/**
 * Mirrors backend/src/utils/vitalSignsAnalyzer.js so the registration form
 * can show an immediate status preview as someone types. The backend
 * re-runs the same analysis server-side and is the source of truth for
 * what actually gets stored.
 */

function worst(...statuses: VitalStatus[]): VitalStatus {
  const rank: Record<VitalStatus, number> = { normal: 0, attention: 1, critical: 2 };
  return statuses.reduce((a, b) => (rank[b] > rank[a] ? b : a));
}

export function classifyBloodPressure(systolic: number, diastolic: number): VitalStatus {
  if (systolic >= 180 || diastolic >= 120) return "critical";
  if (systolic < 80 || diastolic < 50) return "critical";
  if (systolic >= 140 || diastolic >= 90) return "critical";
  if (systolic >= 130 || diastolic >= 80) return "attention";
  if (systolic < 90 || diastolic < 60) return "attention";
  return "normal";
}

export function classifyTemperature(temperature: number): VitalStatus {
  if (temperature >= 39.5 || temperature < 35.0) return "critical";
  if (temperature >= 37.8 || temperature < 36.0) return "attention";
  return "normal";
}

export function classifyHeartRate(heartRate: number): VitalStatus {
  if (heartRate >= 130 || heartRate < 40) return "critical";
  if (heartRate >= 100 || heartRate < 60) return "attention";
  return "normal";
}

export interface LivePreview {
  bloodPressureStatus: VitalStatus;
  temperatureStatus: VitalStatus;
  heartRateStatus: VitalStatus;
  overallStatus: VitalStatus;
}

export function previewVitalSigns(
  systolic: number,
  diastolic: number,
  temperature: number,
  heartRate: number
): LivePreview {
  const bloodPressureStatus = classifyBloodPressure(systolic, diastolic);
  const temperatureStatus = classifyTemperature(temperature);
  const heartRateStatus = classifyHeartRate(heartRate);
  return {
    bloodPressureStatus,
    temperatureStatus,
    heartRateStatus,
    overallStatus: worst(bloodPressureStatus, temperatureStatus, heartRateStatus),
  };
}
