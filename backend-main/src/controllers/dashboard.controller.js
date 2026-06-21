const repo = require("../repositories/vitalSigns.repository");
const { asyncHandler } = require("../utils/asyncHandler");

/** GET /api/dashboard/summary */
const getSummary = asyncHandler(async (_req, res) => {
  const summary = await repo.getDashboardSummary();
  res.json({ data: summary });
});

module.exports = { getSummary };
