import { logger } from "../utils/logger.js";

export function requestLogger(req, res, next) {
  const start = performance.now();

  res.once("close", () => {
    const details = {
      method: req.method,

      route: req.route?.path ?? "unmatched",

      statusCode: res.headersSent ? res.statusCode : null,

      durationMs: Number((performance.now() - start).toFixed(2)),
    };

    if (!res.writableFinished) {
      return logger.warn("HTTP request interrupted", details);
    }

    logger.info("HTTP request completed", details);
  });

  next();
}
