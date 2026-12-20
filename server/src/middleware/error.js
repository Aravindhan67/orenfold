export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  console.error('[API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'An unexpected server error occurred.',
  });
}
