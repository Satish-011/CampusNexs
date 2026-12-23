import "dotenv/config";

import { Pool } from "pg";

import { drizzle } from "drizzle-orm/node-postgres";


if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL missing");
}


export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});


pool.on("error", (error) => {
  console.error("PostgreSQL pool error:", error.code);
});


export const db = drizzle({ client: pool });


export async function connectDB() {

  await pool.query("SELECT 1");

  console.log("Interview database connected");

}