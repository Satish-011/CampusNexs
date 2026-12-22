import { ApiError } from "../utils/apiError.js";

export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err instanceof ApiError &&
    err.statusCode >= 400 &&
    err.statusCode < 500
  ) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }

  const messages = {
    400: "Invalid request body",
    413: "Request body too large",
    415: "Unsupported encoding",
  };

  if (err.type && Object.hasOwn(messages, err.status)) {
    return res.status(err.status).json({
      success: false,
      message: messages[err.status],
    });
  }

  console.error("Request failed", req.method, err.name, err.code);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
