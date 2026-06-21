const express = require("express");
const {
  createVitalSign,
  listVitalSigns,
  getVitalSignById,
  getVitalSignsForPatient,
  deleteVitalSign,
} = require("../controllers/vitalSigns.controller");

const router = express.Router();

router.post("/", createVitalSign);
router.get("/", listVitalSigns);
router.get("/patient/:patientId", getVitalSignsForPatient);
router.get("/:id", getVitalSignById);
router.delete("/:id", deleteVitalSign);

module.exports = router;
