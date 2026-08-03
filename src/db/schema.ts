import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  varchar,
  index,
} from "drizzle-orm/pg-core";

// Leaderboard / score entries
export const scores = pgTable(
  "scores",
  {
    id: serial("id").primaryKey(),
    playerName: varchar("player_name", { length: 40 }).notNull(),
    levelId: varchar("level_id", { length: 20 }).notNull(),
    points: integer("points").notNull().default(0),
    timeSeconds: integer("time_seconds").notNull().default(0),
    hintsUsed: integer("hints_used").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    levelIdx: index("scores_level_idx").on(table.levelId),
    pointsIdx: index("scores_points_idx").on(table.points),
  })
);

// Player progress (which levels unlocked / total points / badges)
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 40 }).notNull().unique(),
  totalPoints: integer("total_points").notNull().default(0),
  // comma-separated list of completed level ids, e.g. "level1,level2"
  completed: text("completed").notNull().default(""),
  // comma-separated list of earned badge ids
  badges: text("badges").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
