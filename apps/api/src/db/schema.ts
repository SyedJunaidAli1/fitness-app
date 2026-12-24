import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// Guest users: id is a client-generated UUID used as an identifier (not a
// credential). level/minutes/goal mirror the onboarding answers so the
// server can recompute daily plans and streaks without trusting the client.
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  level: integer("level"),
  minutes: integer("minutes"),
  goal: text("goal"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const dailyActivities = pgTable(
  "daily_activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    exerciseId: text("exercise_id").notNull(),
    completed: boolean("completed").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("daily_activities_user_date_exercise_idx").on(
      table.userId,
      table.date,
      table.exerciseId,
    ),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  activities: many(dailyActivities),
}));

export const dailyActivitiesRelations = relations(dailyActivities, ({ one }) => ({
  user: one(users, { fields: [dailyActivities.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type DailyActivity = typeof dailyActivities.$inferSelect;
export type NewDailyActivity = typeof dailyActivities.$inferInsert;
