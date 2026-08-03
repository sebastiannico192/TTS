"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CrosswordGrid from "@/components/CrosswordGrid";
import Confetti from "@/components/Confetti";
import { usePlayer } from "@/lib/usePlayer";
import type { Crossword, PlacedWord } from "@/lib/crossword";

interface PuzzleResponse {
  levelId: string;
  name: string;
  emoji: string;
  theme: string;
  timer: number;
  basePoints: number;
  crossword: Crossword;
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

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function GamePage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = use(params);
  const router = useRouter();
  const { name, refresh } = usePlayer();

  const [puzzle, setPuzzle] = useState<PuzzleResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [activeWord, setActiveWord] = useState<PlacedWord | null>(null);
  const [cellStatus, setCellStatus] = useState<
    Record<string, "correct" | "wrong" | undefined>
  >({});
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [result, setResult] = useState<{
    points: number;
    totalPoints: number;
    newlyEarned: string[];
  } | null>(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const startedRef = useRef(false);

  // Load puzzle
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/puzzle?level=${encodeURIComponent(level)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat puzzle");
        return res.json();
      })
      .then((data: PuzzleResponse) => {
        if (cancelled) return;
        setPuzzle(data);
        if (data.timer > 0) setTimeLeft(data.timer);
        // activate first across word
        const first =
          data.crossword.words.find((w) => w.direction === "across") ??
          data.crossword.words[0];
        setActiveWord(first ?? null);
      })
      .catch((e) => !cancelled && setLoadError(e.message));
    return () => {
      cancelled = true;
    };
  }, [level]);

  // Timer
  useEffect(() => {
    if (!puzzle || finished || timeUp) return;
    startedRef.current = true;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      if (puzzle.timer > 0) {
        setTimeLeft((t) => {
          if (t === null) return t;
          if (t <= 1) {
            setTimeUp(true);
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [puzzle, finished, timeUp]);

  const acrossWords = useMemo(
    () => puzzle?.crossword.words.filter((w) => w.direction === "across") ?? [],
    [puzzle]
  );
  const downWords = useMemo(
    () => puzzle?.crossword.words.filter((w) => w.direction === "down") ?? [],
    [puzzle]
  );

  const answerMap = useMemo(() => {
    const m: Record<string, string> = {};
    if (!puzzle) return m;
    for (const c of puzzle.crossword.cells) m[`${c.row},${c.col}`] = c.letter;
    return m;
  }, [puzzle]);

  const totalCells = puzzle?.crossword.cells.length ?? 0;
  const filledCount = Object.keys(values).filter((k) => values[k]).length;

  const wordSolved = useCallback(
    (w: PlacedWord) => {
      const dr = w.direction === "down" ? 1 : 0;
      const dc = w.direction === "across" ? 1 : 0;
      for (let i = 0; i < w.length; i++) {
        const key = `${w.row + dr * i},${w.col + dc * i}`;
        if ((values[key] ?? "") !== answerMap[key]) return false;
      }
      return true;
    },
    [values, answerMap]
  );

  const handleCheck = useCallback(async () => {
    if (!puzzle || checking) return;
    setChecking(true);
    const status: Record<string, "correct" | "wrong" | undefined> = {};
    let allCorrect = true;
    for (const c of puzzle.crossword.cells) {
      const key = `${c.row},${c.col}`;
      const typed = values[key] ?? "";
      if (!typed) {
        allCorrect = false;
        continue;
      }
      if (typed === c.letter) status[key] = "correct";
      else {
        status[key] = "wrong";
        allCorrect = false;
      }
    }
    setCellStatus(status);

    if (allCorrect) {
      setFinished(true);
      // submit score
      if (name) {
        try {
          const res = await fetch("/api/score", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              levelId: puzzle.levelId,
              timeSeconds: elapsed,
              hintsUsed,
              timer: puzzle.timer,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            setResult({
              points: data.points,
              totalPoints: data.totalPoints,
              newlyEarned: data.newlyEarned ?? [],
            });
            refresh(name);
          }
        } catch {
          /* ignore */
        }
      }
    } else {
      setMessage("Masih ada yang salah atau kosong. Coba lagi ya! 💪");
      setTimeout(() => setMessage(null), 2500);
      // clear wrong markers after a moment so player can retry
      setTimeout(() => setCellStatus({}), 1200);
    }
    setChecking(false);
  }, [puzzle, values, checking, name, elapsed, hintsUsed, refresh]);

  const handleHint = useCallback(() => {
    if (!puzzle || !activeWord) return;
    // reveal first empty/wrong cell of active word
    const dr = activeWord.direction === "down" ? 1 : 0;
    const dc = activeWord.direction === "across" ? 1 : 0;
    for (let i = 0; i < activeWord.length; i++) {
      const key = `${activeWord.row + dr * i},${activeWord.col + dc * i}`;
      if ((values[key] ?? "") !== answerMap[key]) {
        setValues((v) => ({ ...v, [key]: answerMap[key] }));
        setRevealed((s) => new Set(s).add(key));
        setHintsUsed((h) => h + 1);
        return;
      }
    }
    setMessage("Kata ini sudah benar semua! 🎉");
    setTimeout(() => setMessage(null), 2000);
  }, [puzzle, activeWord, values, answerMap]);

  if (loadError) {
    return (
      <Centered>
        <p className="text-2xl font-bold text-red-500">😵 {loadError}</p>
        <Link href="/levels" className="mt-4 rounded-2xl bg-indigo-500 px-6 py-3 font-bold text-white">
          ← Kembali
        </Link>
      </Centered>
    );
  }

  if (!puzzle) {
    return (
      <Centered>
        <div className="animate-float text-6xl">🧩</div>
        <p className="mt-4 text-xl font-bold text-indigo-600">Memuat puzzle...</p>
      </Centered>
    );
  }

  const timerDanger = timeLeft !== null && timeLeft <= 30;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 via-indigo-50 to-purple-100 px-3 py-5">
      {finished && <Confetti />}

      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/levels"
            className="rounded-full bg-white px-4 py-2 font-bold text-indigo-600 shadow transition hover:scale-105"
          >
            ← Level
          </Link>
          <div className="flex items-center gap-2 text-lg font-extrabold">
            <span className="text-2xl">{puzzle.emoji}</span>
            <span className="text-indigo-700">{puzzle.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {timeLeft !== null ? (
              <span
                className={`rounded-full px-4 py-2 font-extrabold shadow ${
                  timerDanger
                    ? "animate-pulse bg-red-500 text-white"
                    : "bg-white text-indigo-600"
                }`}
              >
                ⏱️ {fmt(timeLeft)}
              </span>
            ) : (
              <span className="rounded-full bg-white px-4 py-2 font-extrabold text-indigo-600 shadow">
                ⏱️ {fmt(elapsed)}
              </span>
            )}
          </div>
        </header>

        {/* Progress bar */}
        <div className="mb-4 flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-white shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all"
              style={{
                width: `${totalCells ? (filledCount / totalCells) * 100 : 0}%`,
              }}
            />
          </div>
          <span className="text-sm font-bold text-slate-500">
            {filledCount}/{totalCells} kotak
          </span>
        </div>

        {message && (
          <div className="mb-3 rounded-2xl bg-amber-100 px-4 py-3 text-center font-bold text-amber-800 shadow animate-pop">
            {message}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Grid + controls */}
          <div className="rounded-3xl bg-white p-4 shadow-xl">
            <CrosswordGrid
              crossword={puzzle.crossword}
              values={values}
              onChange={setValues}
              activeWord={activeWord}
              onActivateWord={setActiveWord}
              cellStatus={cellStatus}
              locked={finished || timeUp}
            />

            {/* Active clue */}
            {activeWord && !finished && (
              <div className="mt-4 rounded-2xl bg-indigo-50 px-4 py-3">
                <p className="text-sm font-bold uppercase tracking-wide text-indigo-400">
                  {activeWord.direction === "across" ? "➡️ Mendatar" : "⬇️ Menurun"}{" "}
                  #{activeWord.number}
                </p>
                <p className="text-lg font-bold text-slate-700">
                  {activeWord.clue}
                </p>
              </div>
            )}

            {/* Controls */}
            {!finished && !timeUp && (
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={handleCheck}
                  disabled={checking}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3 text-lg font-extrabold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:opacity-60"
                >
                  ✅ Cek Jawaban
                </button>
                <button
                  onClick={handleHint}
                  className="rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-lg font-extrabold text-white shadow-lg transition hover:scale-[1.02] active:scale-95"
                >
                  💡 Petunjuk ({hintsUsed})
                </button>
              </div>
            )}
          </div>

          {/* Clue list */}
          <div className="space-y-4">
            <ClueList
              title="➡️ Mendatar"
              words={acrossWords}
              activeWord={activeWord}
              onSelect={setActiveWord}
              isSolved={wordSolved}
            />
            <ClueList
              title="⬇️ Menurun"
              words={downWords}
              activeWord={activeWord}
              onSelect={setActiveWord}
              isSolved={wordSolved}
            />
          </div>
        </div>
      </div>

      {/* Time up modal */}
      {timeUp && !finished && (
        <Modal>
          <div className="text-6xl">⏰</div>
          <h2 className="mt-2 text-3xl font-extrabold text-red-500">Waktu Habis!</h2>
          <p className="mt-2 font-semibold text-slate-500">
            Jangan menyerah, coba lagi ya! 💪
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => window.location.reload()}
              className="rounded-2xl bg-indigo-500 px-6 py-3 font-extrabold text-white shadow transition hover:scale-105"
            >
              🔁 Coba Lagi
            </button>
            <Link
              href="/levels"
              className="rounded-2xl bg-slate-200 px-6 py-3 font-extrabold text-slate-600 shadow transition hover:scale-105"
            >
              ← Level
            </Link>
          </div>
        </Modal>
      )}

      {/* Win modal */}
      {finished && (
        <Modal>
          <div className="text-6xl animate-wiggle">🏆</div>
          <h2 className="mt-2 text-3xl font-extrabold text-emerald-600">
            Hebat, Selesai! 🎉
          </h2>
          <p className="mt-1 font-semibold text-slate-500">
            Kamu menaklukkan {puzzle.name}!
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Stat label="Poin" value={`+${result?.points ?? 0}`} color="text-amber-600" />
            <Stat label="Waktu" value={fmt(elapsed)} color="text-indigo-600" />
            <Stat label="Petunjuk" value={String(hintsUsed)} color="text-fuchsia-600" />
          </div>

          {result && result.newlyEarned.length > 0 && (
            <div className="mt-4 rounded-2xl bg-amber-50 p-3">
              <p className="mb-2 text-sm font-bold text-amber-700">
                🎖️ Medali baru!
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {result.newlyEarned.map((b) => {
                  const meta = BADGE_META[b] ?? { emoji: "🏅", label: b };
                  return (
                    <span
                      key={b}
                      className="animate-pop rounded-full bg-amber-200 px-3 py-1 text-sm font-bold text-amber-800"
                    >
                      {meta.emoji} {meta.label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {!name && (
            <p className="mt-3 text-sm font-semibold text-red-400">
              💡 Kembali ke beranda & isi namamu untuk menyimpan skor!
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/levels"
              className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-3 font-extrabold text-white shadow transition hover:scale-105"
            >
              🎮 Level Lain
            </Link>
            <Link
              href="/leaderboard"
              className="rounded-2xl bg-amber-400 px-6 py-3 font-extrabold text-amber-900 shadow transition hover:scale-105"
            >
              🏆 Leaderboard
            </Link>
            <button
              onClick={() => router.refresh()}
              className="hidden"
            />
          </div>
        </Modal>
      )}
    </main>
  );
}

function ClueList({
  title,
  words,
  activeWord,
  onSelect,
  isSolved,
}: {
  title: string;
  words: PlacedWord[];
  activeWord: PlacedWord | null;
  onSelect: (w: PlacedWord) => void;
  isSolved: (w: PlacedWord) => boolean;
}) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-xl">
      <h3 className="mb-2 text-lg font-extrabold text-indigo-700">{title}</h3>
      <ul className="pretty-scroll max-h-64 space-y-1 overflow-auto pr-1">
        {words.map((w) => {
          const active =
            activeWord?.number === w.number &&
            activeWord?.direction === w.direction;
          const solved = isSolved(w);
          return (
            <li key={`${w.direction}-${w.number}`}>
              <button
                onClick={() => onSelect(w)}
                className={`flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                  active
                    ? "bg-indigo-100 text-indigo-800"
                    : solved
                      ? "text-emerald-600 hover:bg-slate-50"
                      : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="font-extrabold">{w.number}.</span>
                <span className="flex-1">{w.clue}</span>
                {solved && <span>✅</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 py-2">
      <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
      <p className="text-xs font-bold text-slate-400">{label}</p>
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md animate-pop rounded-3xl bg-white p-6 text-center shadow-2xl">
        {children}
      </div>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-sky-100 to-purple-100 p-6 text-center">
      {children}
    </main>
  );
}
