import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { eq } from "drizzle-orm";

import { db } from "../config/db.js";
import { redis } from "../config/redis.js";

import { users } from "../models/user.model.js";
import { tokenBlacklist } from "../models/tokenBlacklist.model.js";

import { generateTokens } from "../utils/generateTokens.js";
import { setToken, clearToken } from "../utils/setToken.js";

import { ApiError } from "../utils/apiError.js";
import { logger } from "../utils/logger.js";

const fields = {
  id: users.id,
  name: users.name,
  email: users.email,
  batch: users.batch,
};

// REGISTER

export async function registerController(req, res) {
  const { name, email, password, batch } = req.body;

  const salt = await bcrypt.genSalt(12);

  const hashedPassword = await bcrypt.hash(password, salt);

  const [user] = await db
    .insert(users)
    .values({
      name,
      email,
      password: hashedPassword,
      batch,
    })
    .onConflictDoNothing({
      target: users.email,
    })
    .returning(fields);

  if (!user) {
    throw new ApiError(409, "User already exists");
  }

  const { accessToken, refreshToken } = await generateTokens(user.id);

  setToken(res, refreshToken);

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    accessToken,
    user,
  });
}

// LOGIN

export async function loginController(req, res) {
  const { email, password } = req.body;

  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!row || !(await bcrypt.compare(password, row.password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { id, name, batch } = row;

  const { accessToken, refreshToken } = await generateTokens(id);

  setToken(res, refreshToken);

  return res.json({
    success: true,
    message: "Login successful",
    accessToken,
    user: {
      id,
      name,
      email: row.email,
      batch,
    },
  });
}

// VERIFY REFRESH TOKEN

function readRefreshToken(req) {
  const token = req.cookies?.refreshToken;

  if (!token) {
    throw new ApiError(401, "Refresh token missing");
  }

  let data;

  try {
    data = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (err) {
    if (!(err instanceof jwt.JsonWebTokenError)) {
      throw err;
    }

    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (
    data.type !== "refresh" ||
    !data.jti ||
    !data.userId ||
    !data.accessId ||
    !Number.isInteger(data.exp) ||
    !Number.isInteger(data.accessExpiry)
  ) {
    throw new ApiError(401, "Invalid refresh token");
  }

  return data;
}

// BLACKLIST TOKEN PAIR

async function revokePair(tx, data, message) {
  const [result] = await tx
    .insert(tokenBlacklist)
    .values({
      tokenId: data.jti,
      expiresAt: new Date(data.exp * 1000),
    })
    .onConflictDoNothing()
    .returning();

  if (!result) {
    throw new ApiError(401, message);
  }

  if (data.accessExpiry * 1000 > Date.now()) {
    await tx
      .insert(tokenBlacklist)
      .values({
        tokenId: data.accessId,
        expiresAt: new Date(data.accessExpiry * 1000),
      })
      .onConflictDoNothing();
  }
}

// REFRESH TOKEN

export async function refreshController(req, res) {
  const data = readRefreshToken(req);

  const { accessToken, refreshToken } = await db.transaction(async (tx) => {
    await revokePair(tx, data, "Please login again");

    return generateTokens(data.userId, tx);
  });

  setToken(res, refreshToken);

  return res.json({
    success: true,
    message: "Tokens refreshed successfully",
    accessToken,
  });
}

// LOGOUT

export async function logoutController(req, res) {
  const data = readRefreshToken(req);

  await db.transaction((tx) => revokePair(tx, data, "Token already revoked"));

  clearToken(res);

  return res.json({
    success: true,
    message: "Logged out successfully",
  });
}

// GET CURRENT USER

export async function getCurrentUserController(req, res) {
  const key = `campusnexs:auth:profile:${req.userId}`;

  res.set("Cache-Control", "private, no-store");

  if (redis?.isReady) {
    try {
      const cachedUser = await redis.get(key);

      if (cachedUser) {
        const user = JSON.parse(cachedUser);

        if (user.id === req.userId) {
          logger.debug("User profile cache hit");

          return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              batch: user.batch,
              createdAt: user.createdAt,
            },
          });
        }
      }
    } catch (error) {
      logger.warn("Profile cache read failed");
    }
  }

  logger.debug("Fetching user from PostgreSQL");

  const [user] = await db
    .select({
      ...fields,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, req.userId))
    .limit(1);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (redis?.isReady) {
    try {
      await redis.set(key, JSON.stringify(user), {
        expiration: {
          type: "EX",
          value: 600,
        },
      });
    } catch (error) {
      logger.warn("Profile cache write failed");
    }
  }

  return res.status(200).json({
    success: true,
    message: "User fetched successfully",
    user,
  });
}
