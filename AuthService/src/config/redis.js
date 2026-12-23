import "dotenv/config";

import { createClient } from "redis";

import { logger } from "../utils/logger.js";

export const redis = process.env.REDIS_URL
  ? createClient({
      url: process.env.REDIS_URL,

      disableOfflineQueue: true,

      socket: {
        connectTimeout: 2000,
      },

      commandOptions: {
        timeout: 250,
      },
    })
  : null;

if (redis) {
  redis.on("error", (err) => {
    logger.warn("Redis unavailable", {
      code: err.code,
    });
  });

  redis.on("ready", () => {
    logger.info("Redis connected");
  });

  redis.connect().catch(() => {
    logger.warn("Using PostgreSQL without Redis");
  });
}
