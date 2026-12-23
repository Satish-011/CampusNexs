import "dotenv/config";
import pg from "pg";

import { drizzle } from "drizzle-orm/node-postgres";
import { logger } from "../utils/logger.js";

const pool = new pg.Pool();

const db = drizzle({ client: pool });

pool.on("error", (error) => {
  logger.error("PostgreSQL pool error", {
    code: error.code,
  });
});

async function connectDB() {
  await pool.query("SELECT 1");

  logger.info("PostgreSQL connected");
}

export { db, pool, connectDB };
