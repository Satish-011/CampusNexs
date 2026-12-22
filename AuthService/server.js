import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";

import { connectDB } from "./src/config/db.js";

import authRoutes from "./src/routes/auth.routes.js";

import { startTokenCleanup } from "./src/jobs/cleanupTokens.js";

import { ApiError } from "./src/utils/apiError.js";

import { errorMiddleware } from "./src/middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use(errorMiddleware);

await connectDB();

startTokenCleanup();

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
