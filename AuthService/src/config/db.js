import pg from "pg";
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";

const { Pool } = pg;

const pool = new Pool();

const db = drizzle({ client: pool });

const connectDB = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("PostgreSQL Connected Successfully");
  } catch (error) {
    console.error("Database Connection Failed", error.message);
    process.exit(1);
  }
};

export { pool, db, connectDB };
