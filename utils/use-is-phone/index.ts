import { useSyncExternalStore } from "react";

// Tailwind's `max-sm`.
const PHONE = "(max-width: 639px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// Whether the screen is phone-wide, for what classes can't change (e.g. a shorter placeholder). False on the server.
export function useIsPhone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false
  );
}
