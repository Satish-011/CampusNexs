import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const experiences = pgTable("experiences", {
  id: uuid("id").defaultRandom().primaryKey(),

  userId: uuid("user_id").notNull(),

  authorName: varchar("author_name", { length: 100 }).notNull(),

  batch: varchar("batch", { length: 9 }).notNull(),

  branch: text("branch"),

  companyName: text("company_name").notNull(),

  role: text("role").notNull(),

  interviewType: text("interview_type").notNull(),

  jobType: text("job_type").notNull(),

  difficulty: text("difficulty").notNull(),

  preparationTips: text("preparation_tips"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});
