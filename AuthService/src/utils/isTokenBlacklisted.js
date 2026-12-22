import { db } from "../config/db.js";
import { tokenBlacklist } from "../models/tokenBlacklist.model.js";
import { eq } from "drizzle-orm";

export const isTokenBlacklisted = async (tokenId) => {
  const [result] = await db
    .select({
      tokenId: tokenBlacklist.tokenId,
    })
    .from(tokenBlacklist)
    .where(eq(tokenBlacklist.tokenId, tokenId))
    .limit(1);

  return Boolean(result);
};
