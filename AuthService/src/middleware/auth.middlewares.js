import jwt from "jsonwebtoken";
import { isTokenBlacklisted } from "../utils/isTokenBlacklisted.js";

export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token missing",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      decoded.type !== "access" ||
      !decoded.jti ||
      !decoded.userId ||
      !Number.isInteger(decoded.exp)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }

  try {
    const isBlacklisted = await isTokenBlacklisted(decoded.jti);

    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: "Please login again",
      });
    }

    req.userId = decoded.userId;
    req.accessTokenId = decoded.jti;
    req.accessTokenExpiry = decoded.exp;

    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
