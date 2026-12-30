import "dotenv/config";

import express from "express";

import { connectDB, pool } from "./src/config/db.js";

import experienceRoutes from "./src/routes/experience.routes.js";

const app = express();

const port = Number(process.env.PORT || 3001);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    message: "InterviewExperienceService is running",
  });
});

app.use("/api/experiences", experienceRoutes);

try {
  await connectDB();

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
} catch (error) {
  console.error("Database connection failed:", error.code);

  await pool.end();

  process.exitCode = 1;
}
