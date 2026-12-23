import "dotenv/config";

import { migrate } from "drizzle-orm/node-postgres/migrator";

import { db, pool } from "./src/config/db.js";

try {
  const result = await pool.query("SELECT current_database()");

  console.log("Database:", result.rows[0].current_database);

  if (result.rows[0].current_database !== "campusnex_experience_db") {
    throw new Error("Wrong database connected");
  }

  await migrate(db, {
    migrationsFolder: "./drizzle",
  });

  console.log("Migration completed successfully");
} catch (error) {
  console.error("Migration failed:", error.message);
  console.error(error.cause?.message);

  process.exitCode = 1;
} finally {
  await pool.end();
}
