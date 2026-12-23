import "dotenv/config";

import { Pool } from "pg";

import { drizzle } from "drizzle-orm/node-postgres";

export const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,

  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("PostgreSQL Pool Error:", error.code);
});

export const db = drizzle({ client: pool });

export async function connectDB() {
  await pool.query("SELECT 1");

  console.log("Interview Experience Database Connected");
}
