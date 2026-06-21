const { fetchPatientsFromService, fetchPatientFromService } = require("../services/patientsService");
const { asyncHandler } = require("../utils/asyncHandler");

/**
 * GET /api/patients
 * Proxies the patient list from the Patients Service (Group G1) so the
 * frontend has a single backend to talk to. Supports the same ?search=
 * and ?active= query params the upstream service exposes.
 */
const listPatients = asyncHandler(async (req, res) => {
  const { search, active } = req.query;
  const result = await fetchPatientsFromService({ search, active });
  res.json(result);
});

/**
 * GET /api/patients/:id
 * Proxies a single patient lookup from the Patients Service.
 */
const getPatient = asyncHandler(async (req, res) => {
  const patient = await fetchPatientFromService(req.params.id);
  res.json({ data: patient });
});

module.exports = { listPatients, getPatient };
