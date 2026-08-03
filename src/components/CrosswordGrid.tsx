"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Crossword, PlacedWord } from "@/lib/crossword";

export interface ActiveWord {
  word: PlacedWord | null;
}

interface Props {
  crossword: Crossword;
  values: Record<string, string>; // "r,c" -> letter typed
  onChange: (values: Record<string, string>) => void;
  activeWord: PlacedWord | null;
  onActivateWord: (word: PlacedWord) => void;
  cellStatus: Record<string, "correct" | "wrong" | undefined>;
  locked?: boolean;
}

export default function CrosswordGrid({
  crossword,
  values,
  onChange,
  activeWord,
  onActivateWord,
  cellStatus,
  locked = false,
}: Props) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const filledSet = useRef(new Set<string>());
  filledSet.current = new Set(crossword.cells.map((c) => `${c.row},${c.col}`));

  const cellByKey = useRef<Record<string, (typeof crossword.cells)[number]>>({});
  cellByKey.current = {};
  for (const c of crossword.cells) cellByKey.current[`${c.row},${c.col}`] = c;

  const focusCell = useCallback((r: number, c: number) => {
    const el = inputRefs.current[`${r},${c}`];
    if (el) el.focus();
  }, []);

  // Move to next cell within the active word
  const moveNext = useCallback(
    (r: number, c: number) => {
      if (!activeWord) return;
      const dr = activeWord.direction === "down" ? 1 : 0;
      const dc = activeWord.direction === "across" ? 1 : 0;
      const nr = r + dr;
      const nc = c + dc;
      if (filledSet.current.has(`${nr},${nc}`)) focusCell(nr, nc);
    },
    [activeWord, focusCell]
  );

  const movePrev = useCallback(
    (r: number, c: number) => {
      if (!activeWord) return;
      const dr = activeWord.direction === "down" ? 1 : 0;
      const dc = activeWord.direction === "across" ? 1 : 0;
      const pr = r - dr;
      const pc = c - dc;
      if (filledSet.current.has(`${pr},${pc}`)) focusCell(pr, pc);
    },
    [activeWord, focusCell]
  );

  const handleInput = (r: number, c: number, raw: string) => {
    if (locked) return;
    const letter = raw.slice(-1).toUpperCase().replace(/[^A-Z]/g, "");
    const next = { ...values };
    if (letter) {
      next[`${r},${c}`] = letter;
    } else {
      delete next[`${r},${c}`];
    }
    onChange(next);
    if (letter) moveNext(r, c);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    r: number,
    c: number
  ) => {
    if (e.key === "Backspace") {
      if (!values[`${r},${c}`]) {
        e.preventDefault();
        const next = { ...values };
        const dr = activeWord?.direction === "down" ? 1 : 0;
        const dc = activeWord?.direction === "across" ? 1 : 0;
        delete next[`${r - dr},${c - dc}`];
        onChange(next);
        movePrev(r, c);
      }
    } else if (e.key === "ArrowRight") {
      if (filledSet.current.has(`${r},${c + 1}`)) focusCell(r, c + 1);
    } else if (e.key === "ArrowLeft") {
      if (filledSet.current.has(`${r},${c - 1}`)) focusCell(r, c - 1);
    } else if (e.key === "ArrowDown") {
      if (filledSet.current.has(`${r + 1},${c}`)) focusCell(r + 1, c);
    } else if (e.key === "ArrowUp") {
      if (filledSet.current.has(`${r - 1},${c}`)) focusCell(r - 1, c);
    }
  };

  const isActiveCell = (r: number, c: number) => {
    if (!activeWord) return false;
    const dr = activeWord.direction === "down" ? 1 : 0;
    const dc = activeWord.direction === "across" ? 1 : 0;
    for (let i = 0; i < activeWord.length; i++) {
      if (activeWord.row + dr * i === r && activeWord.col + dc * i === c)
        return true;
    }
    return false;
  };

  const wordsStartingAt = useCallback(
    (r: number, c: number): PlacedWord[] =>
      crossword.words.filter((w) => w.row === r && w.col === c),
    [crossword.words]
  );

  const activateForCell = (r: number, c: number) => {
    // If current active word contains this cell, toggle direction; else pick
    // a word that goes through this cell (prefer across).
    const through = crossword.words.filter((w) => {
      const dr = w.direction === "down" ? 1 : 0;
      const dc = w.direction === "across" ? 1 : 0;
      for (let i = 0; i < w.length; i++) {
        if (w.row + dr * i === r && w.col + dc * i === c) return true;
      }
      return false;
    });
    if (through.length === 0) return;
    if (activeWord && through.length > 1) {
      const other = through.find((w) => w.direction !== activeWord.direction);
      if (other && isActiveCell(r, c)) {
        onActivateWord(other);
        return;
      }
    }
    const across = through.find((w) => w.direction === "across");
    onActivateWord(across ?? through[0]);
  };

  useEffect(() => {
    if (activeWord) focusCell(activeWord.row, activeWord.col);
  }, [activeWord, focusCell]);

  // Responsive cell size based on grid width.
  const cellSize = crossword.cols > 12 ? 30 : crossword.cols > 9 ? 36 : 42;

  return (
    <div className="pretty-scroll max-w-full overflow-auto rounded-2xl bg-indigo-900/5 p-2">
      <div
        className="relative mx-auto"
        style={{
          width: crossword.cols * cellSize,
          height: crossword.rows * cellSize,
        }}
      >
        {crossword.cells.map((cell) => {
          const key = `${cell.row},${cell.col}`;
          const status = cellStatus[key];
          const active = isActiveCell(cell.row, cell.col);
          const isFocusStart =
            activeWord &&
            activeWord.row === cell.row &&
            activeWord.col === cell.col;
          return (
            <div
              key={key}
              className="absolute"
              style={{
                left: cell.col * cellSize,
                top: cell.row * cellSize,
                width: cellSize,
                height: cellSize,
              }}
            >
              {cell.number != null && (
                <span className="pointer-events-none absolute left-0.5 top-0 z-10 text-[9px] font-bold text-slate-500">
                  {cell.number}
                </span>
              )}
              <input
                ref={(el) => {
                  inputRefs.current[key] = el;
                }}
                value={values[key] ?? ""}
                onChange={(e) => handleInput(cell.row, cell.col, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, cell.row, cell.col)}
                onFocus={() => activateForCell(cell.row, cell.col)}
                onClick={() => activateForCell(cell.row, cell.col)}
                inputMode="text"
                autoCapitalize="characters"
                maxLength={1}
                readOnly={locked}
                aria-label={`Kotak baris ${cell.row + 1} kolom ${cell.col + 1}`}
                className={[
                  "h-full w-full rounded-md border text-center font-extrabold uppercase outline-none transition",
                  status === "correct"
                    ? "cell-correct border-green-400"
                    : status === "wrong"
                      ? "cell-wrong border-red-400 animate-shake"
                      : active
                        ? "border-indigo-400 bg-indigo-100 text-indigo-800"
                        : "border-slate-300 bg-white text-slate-800",
                  isFocusStart ? "ring-2 ring-indigo-500" : "",
                ].join(" ")}
                style={{ fontSize: cellSize * 0.45 }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
