import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Initial foundation table only. Remaining entities from the product plan
// (exercises, streaks, achievements, friendships, rewards, ...) are added
// incrementally with the features that need them.
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
