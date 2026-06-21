const repo = require("../repositories/vitalSigns.repository");
const { getOrFetchPatient } = require("../services/patientsService");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

/**
 * GET /api/integrations/medical-records/patients/:patientId
 *
 * Consumed by the Medical Records Service (Group G5) to compose a
 * patient's clinical history. Returns the patient's identity, their full
 * (paginated) vital signs history, and summary statistics.
 */
const getMedicalRecordsView = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  const offset = Number(req.query.offset) || 0;

  let patient;
  try {
    patient = await getOrFetchPatient(patientId);
  } catch (err) {
    throw new ApiError(404, `Patient '${patientId}' was not found`);
  }

  const { data: vitalSignsHistory, count } = await repo.findMany(
    { patientId },
    { limit, offset }
  );
  const summary = await repo.getPatientSummary(patientId);

  res.json({
    data: {
      patient,
      vitalSignsHistory,
      count,
      limit,
      offset,
      summary,
    },
  });
});

/**
 * GET /api/integrations/appointments/patients/:patientId/latest
 *
 * Consumed by the Appointments Service (Group G4) to support clinical
 * decision-making during a scheduled appointment. Returns a compact
 * snapshot rather than the full history: the most recent reading, the
 * patient's current overall risk status, and any recent critical alerts.
 */
const getAppointmentsView = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  let patient;
  try {
    patient = await getOrFetchPatient(patientId);
  } catch (err) {
    throw new ApiError(404, `Patient '${patientId}' was not found`);
  }

  const { data: latest } = await repo.findMany({ patientId }, { limit: 1, offset: 0 });
  const { data: recentCriticalAlerts } = await repo.findMany(
    { patientId, critical: "true" },
    { limit: 5, offset: 0 }
  );

  const latestVitalSign = latest[0] || null;

  res.json({
    data: {
      patient,
      latestVitalSign,
      overallRiskStatus: latestVitalSign ? latestVitalSign.overallStatus : "unknown",
      recentCriticalAlerts,
    },
  });
});

module.exports = { getMedicalRecordsView, getAppointmentsView };
