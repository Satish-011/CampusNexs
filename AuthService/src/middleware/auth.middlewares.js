import jwt from "jsonwebtoken";

import { ApiError } from "../utils/apiError.js";

import { isTokenBlacklisted } from "../utils/isTokenBlacklisted.js";

export async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];

  if (!token) {
    throw new ApiError(401, "Access token missing");
  }

  let data;

  try {
    data = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (err) {
    if (!(err instanceof jwt.JsonWebTokenError)) {
      throw err;
    }

    throw new ApiError(401, "Invalid or expired access token");
  }

  if (
    data.type !== "access" ||
    !data.jti ||
    !data.userId ||
    !Number.isInteger(data.exp)
  ) {
    throw new ApiError(401, "Invalid access token");
  }

  if (await isTokenBlacklisted(data.jti)) {
    throw new ApiError(401, "Please login again");
  }

  req.userId = data.userId;
  req.accessTokenId = data.jti;
  req.accessTokenExpiry = data.exp;

  next();
}
