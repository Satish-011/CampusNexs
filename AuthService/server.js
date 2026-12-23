import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";

import { connectDB, pool } from "./src/config/db.js";

import authRoutes from "./src/routes/auth.routes.js";

import { startTokenCleanup } from "./src/jobs/cleanupTokens.js";

import { ApiError } from "./src/utils/apiError.js";

import { logger } from "./src/utils/logger.js";

import { requestLogger } from "./src/middleware/requestLogger.js";

import { errorMiddleware } from "./src/middleware/error.middleware.js";

const app = express();

const port = Number(process.env.PORT || 3000);

app.use(requestLogger);

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use(errorMiddleware);

async function startupFailed(message, error) {
  logger.error(message, {
    code: error.code,
    errorName: error.name,
  });

  process.exitCode = 1;

  await pool.end();
}

try {
  await connectDB();

  app.listen(port, (error) => {
    if (error) {
      return startupFailed("Server startup failed", error);
    }

    logger.info("AuthService started", {
      port,
    });

    startTokenCleanup();
  });
} catch (error) {
  await startupFailed("AuthService initialization failed", error);
}
