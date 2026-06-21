const { pool } = require("../config/db");

/** Maps a raw DB row (snake_case) into the camelCase shape the API returns. */
function mapRow(row) {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    systolicPressure: row.systolic_pressure,
    diastolicPressure: row.diastolic_pressure,
    temperature: Number(row.temperature),
    heartRate: row.heart_rate,
    measuredAt: row.measured_at,
    bloodPressureStatus: row.blood_pressure_status,
    temperatureStatus: row.temperature_status,
    heartRateStatus: row.heart_rate_status,
    overallStatus: row.overall_status,
    isCritical: row.is_critical,
    alerts: row.alerts,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/**
 * Builds the WHERE clause + params shared by the listing endpoints.
 * Accepts: patientId, critical ("true"/"false"), from, to (ISO date-times).
 */
function buildFilters({ patientId, critical, from, to }) {
  const clauses = [];
  const params = [];

  if (patientId) {
    params.push(patientId);
    clauses.push(`patient_id = $${params.length}`);
  }
  if (critical === "true") {
    clauses.push("is_critical = true");
  } else if (critical === "false") {
    clauses.push("is_critical = false");
  }
  if (from) {
    params.push(from);
    clauses.push(`measured_at >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    clauses.push(`measured_at <= $${params.length}`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return { where, params };
}

async function insert({
  patientId,
  patientName,
  systolicPressure,
  diastolicPressure,
  temperature,
  heartRate,
  measuredAt,
  notes,
  analysis,
}) {
  const result = await pool.query(
    `INSERT INTO vital_signs
       (patient_id, patient_name, systolic_pressure, diastolic_pressure, temperature,
        heart_rate, measured_at, blood_pressure_status, temperature_status,
        heart_rate_status, overall_status, is_critical, alerts, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     RETURNING *`,
    [
      patientId,
      patientName,
      systolicPressure,
      diastolicPressure,
      temperature,
      heartRate,
      measuredAt,
      analysis.bloodPressureStatus,
      analysis.temperatureStatus,
      analysis.heartRateStatus,
      analysis.overallStatus,
      analysis.isCritical,
      JSON.stringify(analysis.alerts),
      notes || null,
    ]
  );
  return mapRow(result.rows[0]);
}

async function findMany(filters, { limit = 50, offset = 0 } = {}) {
  const { where, params } = buildFilters(filters);
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS count FROM vital_signs ${where}`,
    params
  );

  const dataParams = [...params, limit, offset];
  const dataResult = await pool.query(
    `SELECT * FROM vital_signs ${where}
     ORDER BY measured_at DESC
     LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
    dataParams
  );

  return {
    data: dataResult.rows.map(mapRow),
    count: countResult.rows[0].count,
  };
}

async function findById(id) {
  const result = await pool.query("SELECT * FROM vital_signs WHERE id = $1", [id]);
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

async function deleteById(id) {
  const result = await pool.query("DELETE FROM vital_signs WHERE id = $1 RETURNING id", [id]);
  return result.rowCount > 0;
}

async function getDashboardSummary() {
  const totalsResult = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM vital_signs) AS total_measurements,
      (SELECT COUNT(*)::int FROM vital_signs WHERE is_critical = true) AS critical_count,
      (SELECT COUNT(*)::int FROM vital_signs WHERE measured_at >= NOW() - INTERVAL '24 hours') AS last_24h_count,
      (SELECT COUNT(DISTINCT patient_id)::int FROM vital_signs) AS total_patients_monitored
  `);

  const recentCritical = await pool.query(
    `SELECT * FROM vital_signs WHERE is_critical = true ORDER BY measured_at DESC LIMIT 5`
  );
  const recentMeasurements = await pool.query(
    `SELECT * FROM vital_signs ORDER BY measured_at DESC LIMIT 5`
  );

  const totals = totalsResult.rows[0];
  return {
    totalPatientsMonitored: totals.total_patients_monitored,
    totalMeasurements: totals.total_measurements,
    criticalCount: totals.critical_count,
    last24hCount: totals.last_24h_count,
    recentCritical: recentCritical.rows.map(mapRow),
    recentMeasurements: recentMeasurements.rows.map(mapRow),
  };
}

/** Aggregate stats used by the Medical Records integration endpoint. */
async function getPatientSummary(patientId) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total_records,
       COUNT(*) FILTER (WHERE is_critical = true)::int AS critical_records,
       MIN(measured_at) AS first_recorded_at,
       MAX(measured_at) AS last_recorded_at,
       ROUND(AVG(systolic_pressure))::int AS avg_systolic_pressure,
       ROUND(AVG(diastolic_pressure))::int AS avg_diastolic_pressure,
       ROUND(AVG(temperature), 1)::float AS avg_temperature,
       ROUND(AVG(heart_rate))::int AS avg_heart_rate
     FROM vital_signs WHERE patient_id = $1`,
    [patientId]
  );
  const row = result.rows[0];
  return {
    totalRecords: row.total_records,
    criticalRecords: row.critical_records,
    firstRecordedAt: row.first_recorded_at,
    lastRecordedAt: row.last_recorded_at,
    averages: {
      systolicPressure: row.avg_systolic_pressure,
      diastolicPressure: row.avg_diastolic_pressure,
      temperature: row.avg_temperature,
      heartRate: row.avg_heart_rate,
    },
  };
}

module.exports = {
  mapRow,
  insert,
  findMany,
  findById,
  deleteById,
  getDashboardSummary,
  getPatientSummary,
};
