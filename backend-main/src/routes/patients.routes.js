const express = require("express");
const { listPatients, getPatient } = require("../controllers/patients.controller");

const router = express.Router();

router.get("/", listPatients);
router.get("/:id", getPatient);

module.exports = router;
