import { redis } from "../config/redis.js";

import { rateLimiterScript } from "../scripts/rateLimiter.js";

import { ApiError } from "../utils/apiError.js";

export function rateLimiter(limit, windowSize) {
  return async (req, res, next) => {
    try {
      if (!redis?.isReady) {
        return next(new ApiError(503, "Rate limiter unavailable"));
      }

      const ip = req.ip;

      const key = `rateLimit:login:${ip}`;

      const result = await redis.eval(rateLimiterScript, {
        keys: [key],

        arguments: [String(limit), String(windowSize)],
      });

      if (result === 0) {
        return next(
          new ApiError(429, "Too many requests. Please try again later."),
        );
      }

      next();
    } catch (error) {
      next(new ApiError(503, "Rate limiter unavailable"));
    }
  };
}
