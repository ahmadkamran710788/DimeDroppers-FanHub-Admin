"use client";

import { useEffect, useState } from "react";

// `value`, once it has stopped changing for `delay` ms (a search box's text, so each keystroke isn't a request).
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
