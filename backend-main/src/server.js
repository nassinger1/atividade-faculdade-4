const env = require("./config/env");
const { runMigrations } = require("./config/db");
const buildApp = require("./app");

async function start() {
  try {
    console.log("[main-service] Checking/creating database tables...");
    await runMigrations();
  } catch (err) {
    console.error("[main-service] Failed to run database migrations:", err);
    process.exit(1);
  }

  const app = buildApp();

  app.listen(env.port, () => {
    console.log(`Patient Monitoring Main Service listening on port ${env.port}`);
    console.log(`Health check: http://localhost:${env.port}/api/health`);
    console.log(`Patients Service URL: ${env.patientsService.baseUrl}`);
  });
}

start();
