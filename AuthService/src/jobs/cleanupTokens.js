import cron from "node-cron";
import { db } from "../config/db.js";
import { tokenBlacklist } from "../models/tokenBlacklist.model.js";
import { lte } from "drizzle-orm";

export const startTokenCleanup = () => {
  cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        await db
          .delete(tokenBlacklist)
          .where(lte(tokenBlacklist.expiresAt, new Date()));

        console.log("Expired tokens deleted successfully");
      } catch (error) {
        console.error("Token cleanup failed:", error.message);
      }
    },
    {
      noOverlap: true,
    },
  );
};
