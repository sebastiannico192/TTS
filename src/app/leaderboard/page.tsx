"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePlayer } from "@/lib/usePlayer";

interface Entry {
  rank: number;
  name: string;
  points: number;
  bestTime?: number;
  badgeCount?: number;
}

const TABS = [
  { id: "", label: "🌟 Global", emoji: "🌟" },
  { id: "level1", label: "🌱 Pemula", emoji: "🌱" },
  { id: "level2", label: "📚 Menengah", emoji: "📚" },
  { id: "level3", label: "🧠 Ahli", emoji: "🧠" },
  { id: "level4", label: "👑 Master", emoji: "👑" },
  { id: "daily", label: "⚡ Harian", emoji: "⚡" },
];

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { name } = usePlayer();
  const [tab, setTab] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = tab ? `/api/leaderboard?level=${tab}` : "/api/leaderboard";
    fetch(url)
      .then((r) => r.json())
      .then((d) => setEntries(d.entries ?? []))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-100 via-orange-50 to-rose-100 px-5 py-8">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex items-center justify-between">
          <Link
            href="/levels"
            className="rounded-full bg-white px-4 py-2 font-bold text-indigo-600 shadow transition hover:scale-105"
          >
            ← Level
          </Link>
          <Link
            href="/"
            className="rounded-full bg-white px-4 py-2 font-bold text-indigo-600 shadow transition hover:scale-105"
          >
            🏠 Beranda
          </Link>
        </header>

        <div className="mb-6 text-center">
          <h1 className="text-4xl font-extrabold text-orange-600 sm:text-5xl">
            🏆 Leaderboard
          </h1>
          <p className="mt-1 font-semibold text-slate-500">
            Siapa jagoan TTS hari ini? 🔥
          </p>
        </div>

        {/* Tabs */}
        <div className="pretty-scroll mb-5 flex gap-2 overflow-x-auto pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold shadow transition ${
                tab === t.id
                  ? "bg-orange-500 text-white"
                  : "bg-white text-slate-600 hover:scale-105"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-4 shadow-xl">
          {loading ? (
            <p className="py-10 text-center font-bold text-slate-400">
              Memuat... ⏳
            </p>
          ) : entries.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-5xl">🫥</p>
              <p className="mt-2 font-bold text-slate-500">
                Belum ada skor di sini.
              </p>
              <p className="text-sm font-semibold text-slate-400">
                Jadilah yang pertama! 🚀
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {entries.map((e) => {
                const isMe = name && e.name === name;
                return (
                  <li
                    key={`${e.rank}-${e.name}`}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition ${
                      isMe
                        ? "bg-indigo-100 ring-2 ring-indigo-300"
                        : e.rank <= 3
                          ? "bg-amber-50"
                          : "bg-slate-50"
                    }`}
                  >
                    <span className="w-8 text-center text-xl font-extrabold text-slate-500">
                      {MEDALS[e.rank - 1] ?? e.rank}
                    </span>
                    <span className="flex-1 font-extrabold text-slate-700">
                      {e.name} {isMe && <span className="text-indigo-500">(kamu)</span>}
                    </span>
                    {e.badgeCount != null && e.badgeCount > 0 && (
                      <span className="text-sm font-bold text-fuchsia-500">
                        🎖️{e.badgeCount}
                      </span>
                    )}
                    {e.bestTime != null && e.bestTime > 0 && (
                      <span className="text-xs font-bold text-slate-400">
                        ⏱️{Math.floor(e.bestTime / 60)}:
                        {(e.bestTime % 60).toString().padStart(2, "0")}
                      </span>
                    )}
                    <span className="w-20 text-right font-extrabold text-amber-600">
                      ⭐ {e.points}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/levels"
            className="inline-block rounded-2xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-8 py-4 text-lg font-extrabold text-white shadow-lg transition hover:scale-105"
          >
            🎮 Main & Naik Peringkat!
          </Link>
        </div>
      </div>
    </main>
  );
}
