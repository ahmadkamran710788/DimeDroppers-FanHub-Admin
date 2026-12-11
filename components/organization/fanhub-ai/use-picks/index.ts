"use client";

import { useState } from "react";
import { MESSAGE_MAX_CHARS } from "@/components/organization/fanhub-ai/data";
import { MAX_PICKS } from "@/components/organization/fanhub-ai/pick-bar";

// The ticked choices of a list that can be picked together, in the order they were ticked (at most MAX_PICKS).
export function usePicks(ids: string[]) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : prev.length >= MAX_PICKS ? prev : [...prev, id]
    );
  const toggleAll = () =>
    setPicked((prev) => (prev.length >= Math.min(ids.length, MAX_PICKS) ? [] : ids.slice(0, MAX_PICKS)));
  return { picked, toggle, toggleAll, isPicked: (id: string) => picked.includes(id) };
}

// The organiser's message for picks sent together: "Accept: Hussain M. · Photo for the fan wall, Kashuf · …".
export function pickMessage(action: string | null, labels: string[]): string {
  const list = labels.join(", ");
  const text = action ? `${action}: ${list}` : list;
  return text.length > MESSAGE_MAX_CHARS ? `${text.slice(0, MESSAGE_MAX_CHARS - 1)}…` : text;
}
