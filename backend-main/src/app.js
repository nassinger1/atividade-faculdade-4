const express = require("express");
const cors = require("cors");

const env = require("./config/env");
const { checkConnection } = require("./config/db");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

function buildApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigins.includes("*") ? true : env.corsOrigins,
    })
  );
  app.use(express.json());

  app.use((req, _res, next) => {
    console.log(`[main-service] ${req.method} ${req.originalUrl}`);
    next();
  });

  app.get("/api/health", async (_req, res) => {
    try {
      await checkConnection();
      res.json({
        status: "ok",
        service: "patient-monitoring-main-service",
        database: "connected",
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        status: "degraded",
        service: "patient-monitoring-main-service",
        database: "unreachable",
        error: err.message,
      });
    }
  });

  app.use("/api", routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = buildApp;
