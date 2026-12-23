import { ApiError } from "../utils/apiError.js";
import { logger } from "../utils/logger.js";

export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err instanceof ApiError &&
    err.statusCode >= 400 &&
    err.statusCode < 500
  ) {
    logger.warn(err.message, {
      statusCode: err.statusCode,
      method: req.method,
      route: req.route?.path,
    });

    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }
  if (err instanceof ApiError && err.statusCode === 503) {
    logger.error(err.message, {
      statusCode: 503,
      method: req.method,
      route: req.route?.path,
    });

    return res.status(503).json({
      success: false,
      message: "Service temporarily unavailable",
    });
  }

  const messages = {
    400: "Invalid request body",
    413: "Request body too large",
    415: "Unsupported encoding",
  };

  if (err.type && Object.hasOwn(messages, err.status)) {
    logger.warn(messages[err.status], {
      statusCode: err.status,
      method: req.method,
    });

    return res.status(err.status).json({
      success: false,
      message: messages[err.status],
    });
  }

  logger.error("Internal server error", {
    statusCode: 500,
    method: req.method,
    route: req.route?.path,
    errorName: err.name,
    errorCode: err.code,
  });

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
