require("dotenv").config();

function parseOrigins(value) {
  if (!value) return ["*"];
  return value.split(",").map((origin) => origin.trim());
}

const env = {
  port: Number(process.env.PORT) || 4000,

  db: {
    connectionString: process.env.DATABASE_URL || null,
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
    database: process.env.PGDATABASE || "patient_monitoring",
    ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : false,
  },

  patientsService: {
    baseUrl: process.env.PATIENTS_SERVICE_URL || "http://localhost:4001/api",
    timeoutMs: Number(process.env.PATIENTS_SERVICE_TIMEOUT_MS) || 5000,
  },

  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
};

module.exports = env;
