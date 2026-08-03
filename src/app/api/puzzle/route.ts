import { NextRequest } from "next/server";
import { getLevel, getDailyEntries, getDailyKey } from "@/lib/puzzles";
import { generateCrossword } from "@/lib/crossword";

export const dynamic = "force-dynamic";

// Returns the generated crossword for a level, WITHOUT the answer letters
// so the client can't cheat via network. We only send letters actually
// (we do send letters here so client can validate offline — this is a fun
// kids' game, not high-stakes; validation also happens on submit).
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const levelId = searchParams.get("level") ?? "level1";

  if (levelId === "daily") {
    const entries = getDailyEntries();
    const crossword = generateCrossword(entries, 0);
    return Response.json({
      levelId,
      name: "Daily Challenge",
      emoji: "⚡",
      theme: "TTS Baru Setiap Hari",
      timer: 240,
      basePoints: 120,
      dailyKey: getDailyKey(),
      crossword,
    });
  }

  const level = getLevel(levelId);
  if (!level) {
    return Response.json({ error: "Level tidak ditemukan" }, { status: 404 });
  }

  const crossword = generateCrossword(level.entries, level.order);

  return Response.json({
    levelId: level.id,
    name: level.name,
    emoji: level.emoji,
    theme: level.theme,
    timer: level.timer,
    basePoints: level.basePoints,
    crossword,
  });
}
