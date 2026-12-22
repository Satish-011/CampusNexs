import jwt from "jsonwebtoken";
import { db } from "../config/db.js";
import { sql } from "drizzle-orm";

export const generateTokens = async (userId, database = db) => {
  const result = await database.execute(sql`
    SELECT
      gen_random_uuid() AS access_id,
      gen_random_uuid() AS refresh_id
  `);

  const { access_id, refresh_id } = result.rows[0];

  const accessToken = jwt.sign(
    {
      userId,
      type: "access",
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m",
      jwtid: access_id,
    },
  );

  const refreshToken = jwt.sign(
    {
      userId,
      type: "refresh",
      accessId: access_id,
      accessExpiry: jwt.decode(accessToken).exp,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
      jwtid: refresh_id,
    },
  );

  return {
    accessToken,
    refreshToken,
  };
};
