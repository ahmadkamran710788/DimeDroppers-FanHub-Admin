"use client";

import { useEffect, useState } from "react";
import { backendFetch } from "@/utils/api-call";

interface Loaded<T> {
  endpoint: string;
  data: T | null;
}

// GETs one game-detail endpoint (a recap or the insights) for a card. Without an error toast: the Media tab asks for
// every played game, and one that has none yet (404, or insights still null) shows that on its own card instead.
export function useGameMedia<T>(endpoint: string) {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const done = (data: T | null) => {
      if (!cancelled) setLoaded({ endpoint, data });
    };
    backendFetch(endpoint)
      .then(async (res) => {
        if (!res.ok) return done(null);
        const body = (await res.json()) as { data?: T | T[] };
        done((Array.isArray(body.data) ? body.data[0] : body.data) ?? null);
      })
      .catch(() => done(null));
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  const current = loaded?.endpoint === endpoint ? loaded : null;
  return { data: current?.data ?? null, loading: !current };
}
