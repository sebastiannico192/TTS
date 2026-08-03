import { NextRequest } from "next/server";
import { getOrCreatePlayer, parseList } from "@/lib/playerStore";
import { LEVELS } from "@/lib/puzzles";

export const dynamic = "force-dynamic";

// GET /api/progress?name=Andi  -> player progress
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name")?.trim();
  if (!name) {
    return Response.json({ error: "name diperlukan" }, { status: 400 });
  }

  const player = await getOrCreatePlayer(name);
  const completed = parseList(player.completed);
  const badges = parseList(player.badges);

  // Determine unlocked levels: level1 always unlocked; each next level
  // unlocks when the previous is completed.
  const unlocked: string[] = ["level1", "daily"];
  for (let i = 0; i < LEVELS.length; i++) {
    if (completed.includes(LEVELS[i].id) && LEVELS[i + 1]) {
      unlocked.push(LEVELS[i + 1].id);
    }
  }

  return Response.json({
    name: player.name,
    totalPoints: player.totalPoints,
    completed,
    badges,
    unlocked: Array.from(new Set(unlocked)),
  });
}
