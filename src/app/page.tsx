"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlayer } from "@/lib/usePlayer";

export default function HomePage() {
  const { name, progress, savePlayer, logout } = usePlayer();
  const [draft, setDraft] = useState("");

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-400 via-indigo-400 to-purple-500">
      {/* Floating decorations */}
      <div className="pointer-events-none absolute inset-0 select-none text-5xl opacity-40">
        <span className="absolute left-[8%] top-[15%] animate-float">✏️</span>
        <span className="absolute right-[12%] top-[20%] animate-float [animation-delay:1s]">📚</span>
        <span className="absolute left-[15%] bottom-[18%] animate-float [animation-delay:0.5s]">🧠</span>
        <span className="absolute right-[10%] bottom-[22%] animate-float [animation-delay:1.5s]">⭐</span>
        <span className="absolute left-[45%] top-[8%] animate-float [animation-delay:2s]">🎯</span>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-5 py-12 text-center">
        {/* Logo */}
        <div className="animate-pop">
          <div className="mb-3 inline-block rounded-3xl bg-white/95 px-6 py-3 shadow-2xl">
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
              <span className="text-indigo-600">TTS</span>{" "}
              <span className="bg-gradient-to-r from-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
                Master
              </span>{" "}
              <span className="inline-block animate-wiggle">🧩</span>
            </h1>
          </div>
          <p className="mx-auto max-w-md text-lg font-semibold text-white drop-shadow sm:text-xl">
            Asah otakmu & taklukkan semua level teka-teki silang! 🚀
          </p>
        </div>

        {/* Player card */}
        <div className="mt-10 w-full max-w-md rounded-3xl bg-white/95 p-6 shadow-2xl">
          {name ? (
            <div className="animate-pop">
              <p className="text-sm font-semibold text-slate-500">Selamat datang kembali,</p>
              <p className="text-2xl font-extrabold text-indigo-600">👋 {name}</p>
              {progress && (
                <div className="mt-3 flex items-center justify-center gap-4 text-sm font-bold">
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">
                    ⭐ {progress.totalPoints} poin
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                    ✅ {progress.completed.length} level
                  </span>
                  <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-fuchsia-700">
                    🎖️ {progress.badges.length} medali
                  </span>
                </div>
              )}
              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href="/levels"
                  className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-4 text-xl font-extrabold text-white shadow-lg transition hover:scale-[1.03] active:scale-95"
                >
                  🎮 Mulai Bermain
                </Link>
                <div className="flex gap-3">
                  <Link
                    href="/leaderboard"
                    className="flex-1 rounded-2xl bg-amber-400 px-4 py-3 font-bold text-amber-900 shadow transition hover:scale-[1.03] active:scale-95"
                  >
                    🏆 Leaderboard
                  </Link>
                  <button
                    onClick={logout}
                    className="rounded-2xl bg-slate-200 px-4 py-3 font-bold text-slate-600 shadow transition hover:scale-[1.03] active:scale-95"
                  >
                    Ganti 🔄
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                savePlayer(draft);
              }}
            >
              <label className="text-lg font-bold text-slate-700">
                Siapa namamu, jagoan? 🎒
              </label>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ketik namamu di sini..."
                maxLength={40}
                className="mt-3 w-full rounded-2xl border-4 border-indigo-200 px-4 py-3 text-center text-lg font-bold outline-none transition focus:border-indigo-400"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-4 text-xl font-extrabold text-white shadow-lg transition enabled:hover:scale-[1.03] enabled:active:scale-95 disabled:opacity-50"
              >
                🚀 Ayo Main!
              </button>
            </form>
          )}
        </div>

        <p className="mt-8 text-sm font-semibold text-white/80">
          Dibuat spesial untuk pelajar SMP 💙
        </p>
      </div>
    </main>
  );
}
