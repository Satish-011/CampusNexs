import cron from "node-cron";

import { lte } from "drizzle-orm";

import { db } from "../config/db.js";

import { tokenBlacklist } from "../models/tokenBlacklist.model.js";

import { logger } from "../utils/logger.js";

export function startTokenCleanup() {
  return cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        const result = await db
          .delete(tokenBlacklist)
          .where(lte(tokenBlacklist.expiresAt, new Date()));

        logger.info("Token cleanup completed", {
          deletedCount: result.rowCount,
        });
      } catch (error) {
        logger.error("Token cleanup failed", {
          code: error.cause?.code ?? error.code,
          errorName: error.name,
        });
      }
    },
    {
      noOverlap: true,
    },
  );
}
