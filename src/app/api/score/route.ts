import { NextRequest } from "next/server";
import { db } from "@/db";
import { scores, players } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getOrCreatePlayer, parseList, joinList } from "@/lib/playerStore";
import { getLevel, BADGES } from "@/lib/puzzles";

export const dynamic = "force-dynamic";

interface Body {
  name?: string;
  levelId?: string;
  timeSeconds?: number;
  hintsUsed?: number;
  timer?: number; // configured timer for the level (for speed badge)
}

// POST /api/score  -> record a completed puzzle, update progress & badges
export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const levelId = (body.levelId ?? "").trim();
  const timeSeconds = Math.max(0, Math.floor(body.timeSeconds ?? 0));
  const hintsUsed = Math.max(0, Math.floor(body.hintsUsed ?? 0));

  if (!name || !levelId) {
    return Response.json({ error: "name & levelId diperlukan" }, { status: 400 });
  }

  const isDaily = levelId === "daily";
  const level = getLevel(levelId);
  if (!isDaily && !level) {
    return Response.json({ error: "Level tidak ditemukan" }, { status: 404 });
  }

  const base = isDaily ? 120 : level!.basePoints;
  const wordCount = isDaily ? 6 : level!.entries.length;

  // Scoring: base * words, minus hint penalty, plus time bonus.
  let points = base * wordCount;
  points -= hintsUsed * Math.floor(base / 2);
  const configuredTimer = body.timer ?? (isDaily ? 240 : level!.timer);
  if (configuredTimer > 0) {
    const remaining = Math.max(0, configuredTimer - timeSeconds);
    points += remaining * 5; // time bonus
  }
  points = Math.max(base, points);

  const player = await getOrCreatePlayer(name);

  // Record the score entry (leaderboard).
  await db.insert(scores).values({
    playerName: player.name,
    levelId,
    points,
    timeSeconds,
    hintsUsed,
  });

  // Update player progress.
  const completed = parseList(player.completed);
  const badges = parseList(player.badges);

  const newlyEarned: string[] = [];
  if (!completed.includes(levelId)) {
    completed.push(levelId);
  }
  // Badge for finishing this level.
  if (BADGES[levelId] && !badges.includes(levelId)) {
    badges.push(levelId);
    newlyEarned.push(levelId);
  }
  // No-hint badge.
  if (hintsUsed === 0 && !badges.includes("nohint")) {
    badges.push("nohint");
    newlyEarned.push("nohint");
  }
  // Speed badge: finished a timed level with lots of time to spare.
  if (
    configuredTimer > 0 &&
    timeSeconds <= configuredTimer * 0.5 &&
    !badges.includes("speed")
  ) {
    badges.push("speed");
    newlyEarned.push("speed");
  }

  await db
    .update(players)
    .set({
      totalPoints: player.totalPoints + points,
      completed: joinList(completed),
      badges: joinList(badges),
      updatedAt: new Date(),
    })
    .where(eq(players.id, player.id));

  return Response.json({
    ok: true,
    points,
    totalPoints: player.totalPoints + points,
    completed,
    badges,
    newlyEarned,
  });
}
