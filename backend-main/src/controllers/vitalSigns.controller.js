const repo = require("../repositories/vitalSigns.repository");
const { validatePatientForMeasurement } = require("../services/patientsService");
const { analyzeVitalSigns } = require("../utils/vitalSignsAnalyzer");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const NUMBER_FIELDS = {
  systolicPressure: { min: 1, max: 300, label: "Systolic pressure" },
  diastolicPressure: { min: 1, max: 250, label: "Diastolic pressure" },
  temperature: { min: 25, max: 45, label: "Temperature" },
  heartRate: { min: 1, max: 300, label: "Heart rate" },
};

function parseAndValidateBody(body) {
  const { patientId, measuredAt, notes } = body;

  if (!patientId || typeof patientId !== "string") {
    throw new ApiError(400, "patientId is required and must be a string");
  }

  const values = {};
  for (const [field, rule] of Object.entries(NUMBER_FIELDS)) {
    const raw = body[field];
    const num = Number(raw);
    if (raw === undefined || raw === null || raw === "" || Number.isNaN(num)) {
      throw new ApiError(400, `${rule.label} (${field}) is required and must be a number`);
    }
    if (num < rule.min || num > rule.max) {
      throw new ApiError(
        400,
        `${rule.label} (${field}) must be between ${rule.min} and ${rule.max}`
      );
    }
    values[field] = num;
  }

  let measuredAtDate = new Date();
  if (measuredAt) {
    measuredAtDate = new Date(measuredAt);
    if (Number.isNaN(measuredAtDate.getTime())) {
      throw new ApiError(400, "measuredAt must be a valid ISO date-time");
    }
  }

  return { patientId, ...values, measuredAt: measuredAtDate, notes: notes || null };
}

/**
 * POST /api/vital-signs
 * Validates the patient against the Patients Service, runs indicator
 * analysis against normal ranges, then persists the measurement.
 */
const createVitalSign = asyncHandler(async (req, res) => {
  const payload = parseAndValidateBody(req.body);

  // "Consumes" integration: the patient must be confirmed valid (exists +
  // active) by the Patients Service (Group G1) before we store anything.
  const patient = await validatePatientForMeasurement(payload.patientId);

  const analysis = analyzeVitalSigns(payload);

  const record = await repo.insert({
    ...payload,
    patientName: patient.name,
    analysis,
  });

  res.status(201).json({ data: record });
});

/**
 * GET /api/vital-signs
 * Measurement history with optional filters: patientId, critical, from, to, limit, offset.
 */
const listVitalSigns = asyncHandler(async (req, res) => {
  const { patientId, critical, from, to } = req.query;
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const offset = Number(req.query.offset) || 0;

  const { data, count } = await repo.findMany({ patientId, critical, from, to }, { limit, offset });
  res.json({ data, count, limit, offset });
});

/** GET /api/vital-signs/:id */
const getVitalSignById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new ApiError(400, "id must be a number");

  const record = await repo.findById(id);
  if (!record) throw new ApiError(404, `Vital sign record ${id} was not found`);

  res.json({ data: record });
});

/** GET /api/vital-signs/patient/:patientId */
const getVitalSignsForPatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  const { critical, from, to } = req.query;
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const offset = Number(req.query.offset) || 0;

  const { data, count } = await repo.findMany(
    { patientId, critical, from, to },
    { limit, offset }
  );
  const summary = await repo.getPatientSummary(patientId);

  res.json({ data, count, limit, offset, summary });
});

/** DELETE /api/vital-signs/:id */
const deleteVitalSign = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new ApiError(400, "id must be a number");

  const deleted = await repo.deleteById(id);
  if (!deleted) throw new ApiError(404, `Vital sign record ${id} was not found`);

  res.status(204).send();
});

module.exports = {
  createVitalSign,
  listVitalSigns,
  getVitalSignById,
  getVitalSignsForPatient,
  deleteVitalSign,
};
