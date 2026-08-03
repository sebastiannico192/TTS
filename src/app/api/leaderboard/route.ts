import { NextRequest } from "next/server";
import { db } from "@/db";
import { scores, players } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

// GET /api/leaderboard?level=level1  (optional)
// Without level -> overall ranking by total points from players table.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const level = searchParams.get("level");

  if (level) {
    // Best score per player for this level.
    const rows = await db
      .select({
        playerName: scores.playerName,
        points: sql<number>`max(${scores.points})`.as("points"),
        bestTime: sql<number>`min(${scores.timeSeconds})`.as("best_time"),
      })
      .from(scores)
      .where(eq(scores.levelId, level))
      .groupBy(scores.playerName)
      .orderBy(desc(sql`points`))
      .limit(20);

    return Response.json({
      level,
      entries: rows.map((r, i) => ({
        rank: i + 1,
        name: r.playerName,
        points: Number(r.points),
        bestTime: Number(r.bestTime),
      })),
    });
  }

  const rows = await db
    .select({
      name: players.name,
      totalPoints: players.totalPoints,
      badges: players.badges,
    })
    .from(players)
    .orderBy(desc(players.totalPoints))
    .limit(20);

  return Response.json({
    level: null,
    entries: rows.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      points: r.totalPoints,
      badgeCount: r.badges ? r.badges.split(",").filter(Boolean).length : 0,
    })),
  });
}
