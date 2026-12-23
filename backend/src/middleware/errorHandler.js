export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Uploaded file must be 5 MB or smaller" });
  }
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message || "File upload failed" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  if (err.code === "23505") {
    return res.status(409).json({ message: "Record already exists" });
  }
  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  return res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
