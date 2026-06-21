const axios = require("axios");
const env = require("../config/env");
const { pool } = require("../config/db");
const { ApiError } = require("../utils/asyncHandler");
const patientsRepo = require("../repositories/patients.repository");

const client = axios.create({
  baseURL: env.patientsService.baseUrl,
  timeout: env.patientsService.timeoutMs,
});

/**
 * Fetches a single patient from the Patients Service (Group G1).
 * Throws an ApiError(404) if the service says the patient doesn't exist,
 * or ApiError(502) if the service can't be reached at all.
 */
async function fetchPatientFromService(patientId) {
  try {
    const { data } = await client.get(`/patients/${encodeURIComponent(patientId)}`);
    return data.data;
  } catch (err) {
    if (err.response && err.response.status === 404) {
      throw new ApiError(404, `Patient '${patientId}' was not found in the Patients Service`);
    }
    throw new ApiError(
      502,
      "Could not reach the Patients Service to validate the patient. Please try again shortly.",
      { cause: err.message }
    );
  }
}

/** Proxies the patient list straight from the Patients Service. */
async function fetchPatientsFromService(query = {}) {
  try {
    const { data } = await client.get("/patients", { params: query });
    return data;
  } catch (err) {
    throw new ApiError(
      502,
      "Could not reach the Patients Service to list patients. Please try again shortly.",
      { cause: err.message }
    );
  }
}

/** Upserts a patient snapshot into the local read-model cache. */
async function cachePatient(patient) {
  await pool.query(
    `INSERT INTO patients_cache
       (id, name, document_id, birth_date, gender, blood_type, active, primary_condition, raw_data, last_synced_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       document_id = EXCLUDED.document_id,
       birth_date = EXCLUDED.birth_date,
       gender = EXCLUDED.gender,
       blood_type = EXCLUDED.blood_type,
       active = EXCLUDED.active,
       primary_condition = EXCLUDED.primary_condition,
       raw_data = EXCLUDED.raw_data,
       last_synced_at = NOW()`,
    [
      patient.id,
      patient.name,
      patient.documentId || null,
      patient.birthDate || null,
      patient.gender || null,
      patient.bloodType || null,
      patient.active !== false,
      patient.primaryCondition || null,
      patient,
    ]
  );
}

/**
 * Validates a patient before a vital sign measurement is allowed to be
 * stored: the patient must exist in the Patients Service AND be active.
 * On success, caches the patient locally and returns it.
 */
async function validatePatientForMeasurement(patientId) {
  if (!patientId || typeof patientId !== "string") {
    throw new ApiError(400, "patientId is required");
  }

  const patient = await fetchPatientFromService(patientId);

  if (patient.active === false) {
    throw new ApiError(
      422,
      `Patient '${patientId}' is not active and cannot have new vital signs registered`
    );
  }

  await cachePatient(patient);
  return patient;
}

/**
 * Resolves a patient for read-only integration endpoints: try the local
 * cache first (fast, no network hop), and only fall back to calling the
 * Patients Service if we have never seen this patient before.
 */
async function getOrFetchPatient(patientId) {
  const cached = await patientsRepo.findCachedPatient(patientId);
  if (cached) return cached;

  const patient = await fetchPatientFromService(patientId);
  await cachePatient(patient);
  return patient;
}

module.exports = {
  fetchPatientFromService,
  fetchPatientsFromService,
  validatePatientForMeasurement,
  cachePatient,
  getOrFetchPatient,
};
