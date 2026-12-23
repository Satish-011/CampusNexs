import {
  pgTable,
  uuid,
  integer,
  text,
  unique,
  check,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

import { experiences } from "./experience.model.js";

export const rounds = pgTable(
  "rounds",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    experienceId: uuid("experience_id")
      .notNull()
      .references(() => experiences.id, {
        onDelete: "cascade",
      }),

    roundNumber: integer("round_number").notNull(),

    roundName: text("round_name").notNull(),

    description: text("description").notNull(),

    questions: text("questions").array().notNull().default([]),
  },
  (table) => [
    unique().on(table.experienceId, table.roundNumber),

    check("positive_round", sql`${table.roundNumber} > 0`),
  ],
);
