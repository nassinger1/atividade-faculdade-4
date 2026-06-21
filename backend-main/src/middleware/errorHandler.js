function notFound(req, res) {
  res.status(404).json({ error: "Route not found", path: req.originalUrl });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error("[main-service] Unexpected error:", err);
  }

  res.status(statusCode).json({
    error: err.message || "Internal server error",
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = { notFound, errorHandler };
