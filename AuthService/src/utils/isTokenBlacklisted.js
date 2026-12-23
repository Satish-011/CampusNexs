import { eq } from "drizzle-orm";

import { db } from "../config/db.js";

import { redis } from "../config/redis.js";

import { tokenBlacklist } from "../models/tokenBlacklist.model.js";

import { logger } from "./logger.js";

export async function isTokenBlacklisted(tokenId) {
  const key = `campusnexs:auth:revoked:${tokenId}`;

  if (redis?.isReady) {
    try {
      const cached = await redis.exists(key);

      if (cached) {
        return true;
      }
    } catch {
      logger.warn("Blacklist cache read failed");
    }
  }

  const [row] = await db
    .select({
      expiresAt: tokenBlacklist.expiresAt,
    })
    .from(tokenBlacklist)
    .where(eq(tokenBlacklist.tokenId, tokenId))
    .limit(1);

  if (!row) {
    return false;
  }

  const expiresAt = Math.floor(row.expiresAt.getTime() / 1000);

  if (redis?.isReady && expiresAt > Date.now() / 1000) {
    try {
      await redis.set(key, "1", {
        expiration: {
          type: "EXAT",
          value: expiresAt,
        },
      });
    } catch {
      logger.warn("Blacklist cache write failed");
    }
  }

  return true;
}
