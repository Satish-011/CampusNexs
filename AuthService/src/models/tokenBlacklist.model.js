import { pgTable, uuid, timestamp, index } from "drizzle-orm/pg-core";

export const tokenBlacklist = pgTable(
  "token_blacklist",
  {
    tokenId: uuid("token_id").primaryKey(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("blacklist_expiry_idx").on(table.expiresAt)],
);
