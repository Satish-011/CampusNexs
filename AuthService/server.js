import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";

import { connectDB } from "./src/config/db.js";

import authRoutes from "./src/routes/auth.routes.js";

import { startTokenCleanup } from "./src/jobs/cleanupTokens.js";

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

await connectDB();

startTokenCleanup();

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});