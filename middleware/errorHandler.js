export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }

  return res.status(status).json({ error: err.message });
}
