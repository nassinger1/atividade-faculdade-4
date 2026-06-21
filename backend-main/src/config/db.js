const { Pool } = require("pg");
const env = require("./env");

const poolConfig = env.db.connectionString
  ? { connectionString: env.db.connectionString, ssl: env.db.ssl }
  : {
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      ssl: env.db.ssl,
    };

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  // Catches errors on idle clients in the pool so the process doesn't crash
  console.error("[db] Unexpected error on idle PostgreSQL client", err);
});

/**
 * Creates every table this service needs if it does not exist yet.
 * Safe to run on every boot: CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS.
 */
async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Local read-model cache of patients fetched from the Patients Service
    // (Group G1). We never write patient data here directly - it is only
    // ever populated from a successful validation call to that service.
    // Keeping it lets vital_signs use a real foreign key and lets the
    // dashboard/integration endpoints join against patient info without
    // calling the external service on every read.
    await client.query(`
      CREATE TABLE IF NOT EXISTS patients_cache (
        id              VARCHAR(50) PRIMARY KEY,
        name            VARCHAR(255) NOT NULL,
        document_id     VARCHAR(50),
        birth_date      DATE,
        gender          VARCHAR(20),
        blood_type      VARCHAR(10),
        active          BOOLEAN NOT NULL DEFAULT true,
        primary_condition VARCHAR(255),
        raw_data        JSONB,
        last_synced_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS vital_signs (
        id                    SERIAL PRIMARY KEY,
        patient_id            VARCHAR(50) NOT NULL REFERENCES patients_cache(id),
        patient_name          VARCHAR(255) NOT NULL,
        systolic_pressure     INTEGER NOT NULL,
        diastolic_pressure    INTEGER NOT NULL,
        temperature           NUMERIC(4,1) NOT NULL,
        heart_rate            INTEGER NOT NULL,
        measured_at           TIMESTAMPTZ NOT NULL,
        blood_pressure_status VARCHAR(20) NOT NULL,
        temperature_status    VARCHAR(20) NOT NULL,
        heart_rate_status     VARCHAR(20) NOT NULL,
        overall_status        VARCHAR(20) NOT NULL,
        is_critical            BOOLEAN NOT NULL DEFAULT false,
        alerts                JSONB NOT NULL DEFAULT '[]',
        notes                 TEXT,
        created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vital_signs_patient_id ON vital_signs(patient_id);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vital_signs_measured_at ON vital_signs(measured_at DESC);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vital_signs_is_critical ON vital_signs(is_critical);
    `);

    await client.query("COMMIT");
    console.log("[db] Schema check complete - all tables are present.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function checkConnection() {
  const result = await pool.query("SELECT NOW() AS now");
  return result.rows[0].now;
}

module.exports = { pool, runMigrations, checkConnection };
