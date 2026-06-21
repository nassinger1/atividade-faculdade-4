const { pool } = require("../config/db");

function mapRow(row) {
  // raw_data holds the full original payload from the Patients Service, so
  // prefer it for fidelity (it has fields like phone/email/allergies the
  // dedicated columns don't carry); fall back to the columns if absent.
  const base =
    row.raw_data && typeof row.raw_data === "object"
      ? row.raw_data
      : {
          id: row.id,
          name: row.name,
          documentId: row.document_id,
          birthDate: row.birth_date,
          gender: row.gender,
          bloodType: row.blood_type,
          active: row.active,
          primaryCondition: row.primary_condition,
        };

  return { ...base, lastSyncedAt: row.last_synced_at };
}

async function findCachedPatient(patientId) {
  const result = await pool.query("SELECT * FROM patients_cache WHERE id = $1", [patientId]);
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

module.exports = { findCachedPatient };
