import { logger } from "../server.js";

export const errorHandler = (err, req, res, _next) => {
  logger.error({ err, path: req.path, method: req.method });

  // Prisma unique violation
  if (err.code === "P2002") {
    return res.status(409).json({ error: "A record with this value already exists" });
  }

  // Validation errors
  if (err.name === "ZodError") {
    return res.status(400).json({
      error: "Validation failed",
      details: err.errors.map(e => ({ field: e.path.join("."), message: e.message })),
    });
  }

  // Default
  const status = err.statusCode || err.status || 500;
  const message = process.env.NODE_ENV === "production"
    ? "An unexpected error occurred"
    : err.message;

  res.status(status).json({ error: message });
};

export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}
