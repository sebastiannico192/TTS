import { db } from "@/db";
import { players } from "@/db/schema";
import { eq } from "drizzle-orm";

export function parseList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function joinList(items: string[]): string {
  return Array.from(new Set(items.filter(Boolean))).join(",");
}

export async function getOrCreatePlayer(name: string) {
  const clean = name.trim().slice(0, 40) || "Pemain";
  const existing = await db
    .select()
    .from(players)
    .where(eq(players.name, clean))
    .limit(1);
  if (existing.length) return existing[0];

  const inserted = await db
    .insert(players)
    .values({ name: clean })
    .returning();
  return inserted[0];
}
