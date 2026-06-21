function notFound(req, res) {
  res.status(404).json({ error: "Route not found", path: req.originalUrl });
}

function errorHandler(err, req, res, _next) {
  console.error("[patients-mock-service] Unexpected error:", err);
  res.status(500).json({ error: "Internal server error" });
}

module.exports = { notFound, errorHandler };
