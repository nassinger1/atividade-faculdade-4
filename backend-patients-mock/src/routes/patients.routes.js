const express = require("express");
const { listPatients, getPatientById } = require("../controllers/patients.controller");

const router = express.Router();

router.get("/", listPatients);
router.get("/:id", getPatientById);

module.exports = router;
