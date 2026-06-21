const patients = require("../data/patients");

/**
 * GET /api/patients
 * Supports optional ?search= (matches name or document) and ?active=true|false
 */
function listPatients(req, res) {
  const { search, active } = req.query;
  let result = patients;

  if (typeof search === "string" && search.trim().length > 0) {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.documentId.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term)
    );
  }

  if (active === "true") {
    result = result.filter((p) => p.active === true);
  } else if (active === "false") {
    result = result.filter((p) => p.active === false);
  }

  res.json({ data: result, count: result.length });
}

/**
 * GET /api/patients/:id
 */
function getPatientById(req, res) {
  const { id } = req.params;
  const patient = patients.find(
    (p) => p.id.toLowerCase() === String(id).toLowerCase()
  );

  if (!patient) {
    return res.status(404).json({
      error: "Patient not found",
      patientId: id,
    });
  }

  res.json({ data: patient });
}

module.exports = { listPatients, getPatientById };
