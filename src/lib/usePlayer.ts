"use client";

import { useCallback, useEffect, useState } from "react";

export interface Progress {
  name: string;
  totalPoints: number;
  completed: string[];
  badges: string[];
  unlocked: string[];
}

const STORAGE_KEY = "tts_master_name";

export function usePlayer() {
  const [name, setName] = useState<string>("");
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved) {
      setName(saved);
    } else {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async (playerName: string) => {
    if (!playerName) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/progress?name=${encodeURIComponent(playerName)}`
      );
      if (res.ok) {
        const data = (await res.json()) as Progress;
        setProgress(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (name) refresh(name);
  }, [name, refresh]);

  const savePlayer = useCallback((newName: string) => {
    const clean = newName.trim().slice(0, 40);
    if (!clean) return;
    localStorage.setItem(STORAGE_KEY, clean);
    setName(clean);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setName("");
    setProgress(null);
  }, []);

  return { name, progress, loading, savePlayer, refresh, logout };
}
