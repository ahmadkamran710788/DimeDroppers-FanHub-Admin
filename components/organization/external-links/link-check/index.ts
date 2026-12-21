import { routes } from "@/utils/routes";

// The result of "Test connection" for the link that's in the field (a new value clears it).
export type LinkCheck =
  | { kind: "idle" }
  | { kind: "checking"; url: string }
  // The check route won't test this link (not a GoFan / NFHS Network page): the chip says "Not testable".
  | { kind: "untestable"; url: string }
  | { kind: "ok"; url: string; checkedAt: Date }
  | { kind: "failed"; url: string; checkedAt: Date; status?: number };

export type LinkCheckResult =
  | { kind: "ok" }
  | { kind: "failed"; status?: number }
  // The check route refused the link (e.g. not a GoFan / NFHS Network page): shown as a field error.
  | { kind: "invalid"; message: string };

// Asks the server-side check route (the browser can't fetch gofan.co / nfhsnetwork.com itself) whether the page
// answers. Not stored anywhere yet: the backend doesn't keep link health, so the page checks saved links itself.
export async function checkLink(url: string, signal?: AbortSignal): Promise<LinkCheckResult> {
  try {
    const res = await fetch(routes.api.proxyCheckExternalLink, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal,
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; status?: number; message?: string };
    if (res.status === 400) return { kind: "invalid", message: json.message ?? "This link can't be tested." };
    return json.ok ? { kind: "ok" } : { kind: "failed", status: json.status };
  } catch (e) {
    if (signal?.aborted) throw e;
    return { kind: "failed" };
  }
}

// "Last checked today at 2:28 PM" (Figma), or "Last checked Dec 3 at 2:28 PM" on another day.
export function lastCheckedLabel(date: Date): string {
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const day =
    date.toDateString() === new Date().toDateString()
      ? "today"
      : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `Last checked ${day} at ${time}`;
}
