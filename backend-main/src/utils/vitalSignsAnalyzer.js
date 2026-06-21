/**
 * Indicator Analysis
 * ===================
 * Classifies a single vital sign reading against simplified, illustrative
 * clinical reference ranges. Each parameter is independently scored as
 * "normal", "attention" or "critical"; the overall status is the worst of
 * the three. This is the core of the "automatically identify measurements
 * that fall outside predefined normal ranges" requirement.
 *
 * NOTE: thresholds here are simplified for demonstration purposes and are
 * not meant to replace clinical judgment or a real diagnostic system.
 */

const STATUS = {
  NORMAL: "normal",
  ATTENTION: "attention",
  CRITICAL: "critical",
};

const STATUS_RANK = {
  [STATUS.NORMAL]: 0,
  [STATUS.ATTENTION]: 1,
  [STATUS.CRITICAL]: 2,
};

function worstStatus(...statuses) {
  return statuses.reduce((worst, current) =>
    STATUS_RANK[current] > STATUS_RANK[worst] ? current : worst
  );
}

/**
 * Blood pressure thresholds, loosely based on common hypertension staging.
 * Values in mmHg.
 */
function classifyBloodPressure(systolic, diastolic) {
  if (systolic >= 180 || diastolic >= 120) {
    return { status: STATUS.CRITICAL, reason: "Hypertensive crisis" };
  }
  if (systolic < 80 || diastolic < 50) {
    return { status: STATUS.CRITICAL, reason: "Severe hypotension" };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return { status: STATUS.CRITICAL, reason: "Stage 2 hypertension" };
  }
  if (systolic >= 130 || diastolic >= 80) {
    return { status: STATUS.ATTENTION, reason: "Stage 1 hypertension" };
  }
  if (systolic < 90 || diastolic < 60) {
    return { status: STATUS.ATTENTION, reason: "Mild hypotension" };
  }
  return { status: STATUS.NORMAL, reason: null };
}

/** Body temperature thresholds, in degrees Celsius. */
function classifyTemperature(temperature) {
  if (temperature >= 39.5) {
    return { status: STATUS.CRITICAL, reason: "High fever" };
  }
  if (temperature < 35.0) {
    return { status: STATUS.CRITICAL, reason: "Hypothermia" };
  }
  if (temperature >= 37.8) {
    return { status: STATUS.ATTENTION, reason: "Fever" };
  }
  if (temperature < 36.0) {
    return { status: STATUS.ATTENTION, reason: "Low body temperature" };
  }
  return { status: STATUS.NORMAL, reason: null };
}

/** Heart rate thresholds, in beats per minute. */
function classifyHeartRate(heartRate) {
  if (heartRate >= 130) {
    return { status: STATUS.CRITICAL, reason: "Severe tachycardia" };
  }
  if (heartRate < 40) {
    return { status: STATUS.CRITICAL, reason: "Severe bradycardia" };
  }
  if (heartRate >= 100) {
    return { status: STATUS.ATTENTION, reason: "Tachycardia" };
  }
  if (heartRate < 60) {
    return { status: STATUS.ATTENTION, reason: "Bradycardia" };
  }
  return { status: STATUS.NORMAL, reason: null };
}

/**
 * Runs the full indicator analysis for one reading and returns everything
 * the rest of the application needs: per-parameter status, an overall
 * status, a boolean critical flag, and a flat list of alerts to display.
 */
function analyzeVitalSigns({ systolicPressure, diastolicPressure, temperature, heartRate }) {
  const bloodPressure = classifyBloodPressure(systolicPressure, diastolicPressure);
  const temp = classifyTemperature(temperature);
  const hr = classifyHeartRate(heartRate);

  const overallStatus = worstStatus(bloodPressure.status, temp.status, hr.status);

  const alerts = [];
  if (bloodPressure.status !== STATUS.NORMAL) {
    alerts.push({ parameter: "bloodPressure", status: bloodPressure.status, reason: bloodPressure.reason });
  }
  if (temp.status !== STATUS.NORMAL) {
    alerts.push({ parameter: "temperature", status: temp.status, reason: temp.reason });
  }
  if (hr.status !== STATUS.NORMAL) {
    alerts.push({ parameter: "heartRate", status: hr.status, reason: hr.reason });
  }

  return {
    bloodPressureStatus: bloodPressure.status,
    temperatureStatus: temp.status,
    heartRateStatus: hr.status,
    overallStatus,
    isCritical: overallStatus === STATUS.CRITICAL,
    alerts,
  };
}

module.exports = {
  STATUS,
  classifyBloodPressure,
  classifyTemperature,
  classifyHeartRate,
  analyzeVitalSigns,
};
