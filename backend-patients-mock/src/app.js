const express = require("express");
const cors = require("cors");

const patientsRoutes = require("./routes/patients.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

function buildApp() {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGIN || "*")
    .split(",")
    .map((origin) => origin.trim());

  app.use(
    cors({
      origin: allowedOrigins.includes("*") ? true : allowedOrigins,
    })
  );
  app.use(express.json());

  // Simple request log, useful when demoing the integration live
  app.use((req, _res, next) => {
    console.log(`[patients-mock-service] ${req.method} ${req.originalUrl}`);
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "patients-mock-service",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/patients", patientsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = buildApp;
