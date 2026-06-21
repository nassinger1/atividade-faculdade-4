const express = require("express");

const patientsRoutes = require("./patients.routes");
const vitalSignsRoutes = require("./vitalSigns.routes");
const dashboardRoutes = require("./dashboard.routes");
const integrationsRoutes = require("./integrations.routes");

const router = express.Router();

router.use("/patients", patientsRoutes);
router.use("/vital-signs", vitalSignsRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/integrations", integrationsRoutes);

module.exports = router;
