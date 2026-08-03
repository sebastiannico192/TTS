"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePlayer } from "@/lib/usePlayer";

interface LevelCard {
  id: string;
  name: string;
  emoji: string;
  subtitle: string;
  theme: string;
  color: string;
  questions: string;
}

const LEVEL_CARDS: LevelCard[] = [
  {
    id: "level1",
    name: "Pemula",
    emoji: "🌱",
    subtitle: "Level 1",
    theme: "Pengetahuan Umum",
    color: "from-green-400 to-emerald-500",
    questions: "5 pertanyaan • kata mudah",
  },
  {
    id: "level2",
    name: "Menengah",
    emoji: "📚",
    subtitle: "Level 2",
    theme: "Sekolah & Sains",
    color: "from-amber-400 to-yellow-500",
    questions: "8 pertanyaan • kata panjang",
  },
  {
    id: "level3",
    name: "Ahli",
    emoji: "🧠",
    subtitle: "Level 3",
    theme: "Sejarah, Geografi & Teknologi",
    color: "from-orange-400 to-red-500",
    questions: "10 pertanyaan • lebih sulit",
  },
  {
    id: "level4",
    name: "Master",
    emoji: "👑",
    subtitle: "Level 4",
    theme: "Puzzle Besar + Timer",
    color: "from-fuchsia-500 to-purple-600",
    questions: "12 pertanyaan • ada timer ⏱️",
  },
];

export default function LevelsPage() {
  const { name, progress, loading } = usePlayer();

  const unlocked = useMemo(
    () => new Set(progress?.unlocked ?? ["level1", "daily"]),
    [progress]
  );
  const completed = useMemo(
    () => new Set(progress?.completed ?? []),
    [progress]
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-100 via-purple-50 to-sky-100 px-5 py-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="rounded-full bg-white px-4 py-2 font-bold text-indigo-600 shadow transition hover:scale-105"
          >
            ← Beranda
          </Link>
          {name && progress && (
            <span className="rounded-full bg-white px-4 py-2 font-bold text-amber-600 shadow">
              ⭐ {progress.totalPoints} poin
            </span>
          )}
        </header>

        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-indigo-700 sm:text-5xl">
            Pilih Level 🎮
          </h1>
          <p className="mt-2 font-semibold text-slate-500">
            {name ? `Semangat, ${name}!` : "Kalahkan semua tantangan!"} Selesaikan
            level untuk membuka level berikutnya. 🔓
          </p>
        </div>

        {/* Daily challenge banner */}
        <Link
          href="/game/daily"
          className="mb-6 block overflow-hidden rounded-3xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 p-5 text-white shadow-xl transition hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide opacity-90">
                ⚡ Daily Challenge
              </p>
              <p className="text-2xl font-extrabold">TTS Baru Setiap Hari! 🔥</p>
              <p className="text-sm font-semibold opacity-90">
                Papan peringkat khusus • poin bonus
              </p>
            </div>
            <span className="text-5xl animate-float">🎁</span>
          </div>
        </Link>

        {/* Level grid */}
        <div className="grid gap-5 sm:grid-cols-2">
          {LEVEL_CARDS.map((lvl, idx) => {
            const isUnlocked = unlocked.has(lvl.id) || loading;
            const isDone = completed.has(lvl.id);
            return (
              <div
                key={lvl.id}
                className={`relative overflow-hidden rounded-3xl p-1 shadow-xl transition ${
                  isUnlocked ? "hover:scale-[1.02]" : "opacity-80"
                }`}
              >
                <div
                  className={`rounded-[1.35rem] bg-gradient-to-br ${lvl.color} p-6 text-white`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-6xl drop-shadow-lg">{lvl.emoji}</span>
                    {isDone && (
                      <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-emerald-600">
                        ✅ Selesai
                      </span>
                    )}
                    {!isUnlocked && (
                      <span className="rounded-full bg-black/30 px-3 py-1 text-sm font-extrabold">
                        🔒 Terkunci
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-bold uppercase tracking-wide opacity-90">
                    {lvl.subtitle}
                  </p>
                  <h2 className="text-3xl font-extrabold">{lvl.name}</h2>
                  <p className="mt-1 font-semibold opacity-95">🎯 {lvl.theme}</p>
                  <p className="text-sm font-semibold opacity-90">{lvl.questions}</p>

                  <div className="mt-5">
                    {isUnlocked ? (
                      <Link
                        href={`/game/${lvl.id}`}
                        className="inline-block rounded-2xl bg-white px-6 py-3 text-lg font-extrabold text-slate-800 shadow-lg transition hover:scale-105 active:scale-95"
                      >
                        {isDone ? "🔁 Main Lagi" : "▶️ Main"}
                      </Link>
                    ) : (
                      <div className="inline-block rounded-2xl bg-black/25 px-6 py-3 text-lg font-extrabold">
                        Selesaikan Level {idx} dulu 🔒
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress overview */}
        <div className="mt-8 rounded-3xl bg-white p-6 shadow-xl">
          <h3 className="mb-4 text-xl font-extrabold text-indigo-700">
            📊 Progress Kamu
          </h3>
          <div className="space-y-3">
            {LEVEL_CARDS.map((lvl) => {
              const isDone = completed.has(lvl.id);
              const isUnlocked = unlocked.has(lvl.id) || loading;
              return (
                <div key={lvl.id} className="flex items-center gap-3">
                  <span className="w-8 text-2xl">{lvl.emoji}</span>
                  <span className="w-28 font-bold text-slate-600">{lvl.name}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${lvl.color} transition-all`}
                      style={{ width: isDone ? "100%" : "0%" }}
                    />
                  </div>
                  <span className="w-8 text-right text-xl">
                    {isDone ? "✅" : isUnlocked ? "🔓" : "🔒"}
                  </span>
                </div>
              );
            })}
          </div>
          {progress && progress.badges.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2 font-bold text-slate-600">🎖️ Medali kamu:</p>
              <BadgeRow badges={progress.badges} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

const BADGE_META: Record<string, { emoji: string; label: string }> = {
  level1: { emoji: "🥉", label: "Pemula Hebat" },
  level2: { emoji: "🥈", label: "Pelajar Cerdas" },
  level3: { emoji: "🥇", label: "Sang Ahli" },
  level4: { emoji: "👑", label: "TTS Master" },
  daily: { emoji: "🔥", label: "Rajin Harian" },
  nohint: { emoji: "🧠", label: "Tanpa Petunjuk" },
  speed: { emoji: "⚡", label: "Si Kilat" },
};

function BadgeRow({ badges }: { badges: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((b) => {
        const meta = BADGE_META[b] ?? { emoji: "🏅", label: b };
        return (
          <span
            key={b}
            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800"
          >
            {meta.emoji} {meta.label}
          </span>
        );
      })}
    </div>
  );
}
