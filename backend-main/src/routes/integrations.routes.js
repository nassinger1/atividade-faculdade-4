const express = require("express");
const {
  getMedicalRecordsView,
  getAppointmentsView,
} = require("../controllers/integrations.controller");

const router = express.Router();

// Group G5 - Medical Records Service
router.get("/medical-records/patients/:patientId", getMedicalRecordsView);

// Group G4 - Appointments Service
router.get("/appointments/patients/:patientId/latest", getAppointmentsView);

module.exports = router;
