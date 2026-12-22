import { db } from "../config/db.js";
import { users } from "../models/user.model.js";
import { tokenBlacklist } from "../models/tokenBlacklist.model.js";

import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { generateTokens } from "../utils/generateTokens.js";
import { setToken } from "../utils/setToken.js";

// REGISTER

export const registerController = async (req, res) => {
  try {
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
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        batch: users.batch,
      });

    if (!user) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const { accessToken, refreshToken } = await generateTokens(user.id);

    setToken(res, refreshToken);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      accessToken,
      user,
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// LOGIN

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const { accessToken, refreshToken } = await generateTokens(user.id);

    setToken(res, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        batch: user.batch,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// REFRESH TOKEN

export const refreshController = async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Refresh token missing",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      decoded.type !== "refresh" ||
      !decoded.jti ||
      !decoded.userId ||
      !decoded.accessId ||
      !Number.isInteger(decoded.exp) ||
      !Number.isInteger(decoded.accessExpiry)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }

  try {
    const tokens = await db.transaction(async (tx) => {
      const [result] = await tx
        .insert(tokenBlacklist)
        .values({
          tokenId: decoded.jti,
          expiresAt: new Date(decoded.exp * 1000),
        })
        .onConflictDoNothing()
        .returning();

      if (!result) {
        return null;
      }

      if (decoded.accessExpiry * 1000 > Date.now()) {
        await tx
          .insert(tokenBlacklist)
          .values({
            tokenId: decoded.accessId,
            expiresAt: new Date(decoded.accessExpiry * 1000),
          })
          .onConflictDoNothing();
      }

      return generateTokens(decoded.userId, tx);
    });

    if (!tokens) {
      return res.status(401).json({
        success: false,
        message: "Please login again",
      });
    }

    const { accessToken, refreshToken } = tokens;

    setToken(res, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Tokens refreshed successfully",
      accessToken,
    });
  } catch (error) {
    console.error("Refresh error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// LOGOUT

export const logoutController = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Refresh token missing",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      decoded.type !== "refresh" ||
      !decoded.jti ||
      !decoded.userId ||
      !decoded.accessId ||
      !Number.isInteger(decoded.exp) ||
      !Number.isInteger(decoded.accessExpiry)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }

  try {
    const revoked = await db.transaction(async (tx) => {
      const [result] = await tx
        .insert(tokenBlacklist)
        .values({
          tokenId: decoded.jti,
          expiresAt: new Date(decoded.exp * 1000),
        })
        .onConflictDoNothing()
        .returning();

      if (!result) {
        return false;
      }

      if (decoded.accessExpiry * 1000 > Date.now()) {
        await tx
          .insert(tokenBlacklist)
          .values({
            tokenId: decoded.accessId,
            expiresAt: new Date(decoded.accessExpiry * 1000),
          })
          .onConflictDoNothing();
      }

      return true;
    });

    if (!revoked) {
      return res.status(401).json({
        success: false,
        message: "Token already revoked",
      });
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getCurrentUserController = async (req, res) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        batch: users.batch,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user,
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
