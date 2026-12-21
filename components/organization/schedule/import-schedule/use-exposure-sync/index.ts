"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { backendFetch } from "@/utils/api-call";
import { extractApiErrorMessage } from "@/utils/api-error";
import { routes } from "@/utils/routes";

export type ExposureSyncStatus = "IDLE" | "IN_PROGRESS" | "SUCCESS" | "FAILED";

export interface ExposureState {
  hasCredentials: boolean;
  syncStatus: ExposureSyncStatus;
  syncMessage: string | null;
  lastSyncedAt: string | null;
}

// Shape of each item in the `data` array returned by GET /exposure/sync/status.
interface ExposureStatusPayload {
  syncStatus?: ExposureSyncStatus;
  syncMessage?: string | null;
  lastSyncedAt?: string | null;
  hasCredentials?: boolean;
  organizationType?: string;
}

// Poll cadence for the Exposure sync, as `[afterElapsedMs, everyMs]`. The loop itself is
// unbounded in duration — this widens the gap between requests so a multi-minute sync
// costs a few calls per minute instead of one every 2.5s for as long as it runs.
const POLL_BACKOFF: readonly (readonly [number, number])[] = [
  [0, 2_500],
  [30_000, 5_000],
  [90_000, 10_000],
  [300_000, 15_000],
];

// Consecutive failed polls tolerated before giving up. "No timeout" must not mean polling
// a dead endpoint forever in silence; a single blip resets the count.
const MAX_CONSECUTIVE_POLL_FAILURES = 5;

// Surface a "taking longer than usual" note past this mark. Advisory only — polling continues.
const SLOW_SYNC_NOTICE_MS = 120_000;

// What one status check found: a sync status, or "STOPPED" when polling gave up (session over,
// too many failures).
type SyncCheck = ExposureSyncStatus | "STOPPED";

const isFinalCheck = (check: SyncCheck | undefined) => check === "SUCCESS" || check === "FAILED" || check === "STOPPED";

function pollDelayFor(elapsedMs: number): number {
  let delay = POLL_BACKOFF[0][1];
  for (const [afterMs, everyMs] of POLL_BACKOFF) {
    if (elapsedMs >= afterMs) delay = everyMs;
  }
  return delay;
}

/**
 * The tournament's Exposure Events connection: its saved state (hydrated on load), saving credentials and
 * starting a sync, re-syncing, and polling the sync until it ends. `enabled` false (not a tournament) skips the
 * status read on load; nothing else runs until called.
 */
export function useExposureSync(enabled: boolean) {
  const [exposure, setExposure] = useState<ExposureState>({
    hasCredentials: false,
    syncStatus: "IDLE",
    syncMessage: null,
    lastSyncedAt: null,
  });
  const [connecting, setConnecting] = useState(false);
  // In-flight POST /sync, kept separate from `syncStatus` so the button can disable
  // without claiming a sync started that the backend may still refuse.
  const [resyncing, setResyncing] = useState(false);
  // True once a sync passes SLOW_SYNC_NOTICE_MS — drives an advisory line only.
  const [slowSync, setSlowSync] = useState(false);
  // A sync polled on this visit finished: its games are in.
  const [syncedThisVisit, setSyncedThisVisit] = useState(false);

  // When the sync being polled started; null while nothing is polled. Each start is its own query
  // (the time is in its key), so a newer run (hydration resume, then a Re-sync click) supersedes an
  // older one instead of both polling.
  const [pollStartedAt, setPollStartedAt] = useState<number | null>(null);
  // The run whose checks may still update the card, and its failed checks in a row.
  const pollRunRef = useRef<number | null>(null);
  const pollFailuresRef = useRef(0);

  const failSync = useCallback((message: string) => {
    setSlowSync(false);
    setExposure((p) => ({ ...p, syncStatus: "FAILED", syncMessage: message }));
    toast.error(message);
  }, []);

  const pollExposureStatus = useCallback(() => {
    const startedAt = Date.now();
    pollRunRef.current = startedAt;
    pollFailuresRef.current = 0;
    setSlowSync(false);
    setPollStartedAt(startedAt);
  }, []);

  // One status check of the run started at `startedAt`. It updates the card itself, so a check of
  // a superseded run changes nothing.
  const checkSyncStatus = useCallback(
    async (startedAt: number): Promise<SyncCheck> => {
      const isStale = () => pollRunRef.current !== startedAt;
      try {
        const res = await backendFetch(routes.api.exposureSyncStatus);

        // Terminal, not transient: `backendFetch` already renews the access token
        // proactively and retries once on a 401. Reaching here means that refresh failed,
        // so the session is genuinely over — retrying would only re-run the refresh that
        // just failed.
        if (res.status === 401) {
          if (!isStale()) failSync("Your session expired. Please sign in again.");
          return "STOPPED";
        }

        if (!res.ok) throw new Error(`Status check failed (${res.status})`);

        const json = await res.json().catch(() => null);
        // Accept either envelope shape — reading `data[0]` unconditionally used to degrade
        // into a silent no-op loop if upstream ever returned a bare object.
        const d = (Array.isArray(json?.data) ? json.data[0] : json?.data) as ExposureStatusPayload | undefined;
        if (!d) throw new Error("Unexpected status payload.");

        pollFailuresRef.current = 0;
        if (isStale()) return "STOPPED";

        setExposure((p) => ({
          hasCredentials: d.hasCredentials ?? p.hasCredentials,
          syncStatus: d.syncStatus ?? p.syncStatus,
          syncMessage: d.syncMessage ?? null,
          lastSyncedAt: d.lastSyncedAt ?? p.lastSyncedAt,
        }));

        if (d.syncStatus === "SUCCESS") {
          setSlowSync(false);
          setSyncedThisVisit(true);
          toast.success(d.syncMessage || "Sync complete");
        } else if (d.syncStatus === "FAILED") {
          setSlowSync(false);
          toast.error(d.syncMessage || "Sync failed");
        }
        return d.syncStatus ?? "IN_PROGRESS";
      } catch (error) {
        // Ride out transient blips, but don't poll a dead endpoint indefinitely.
        pollFailuresRef.current += 1;
        if (pollFailuresRef.current >= MAX_CONSECUTIVE_POLL_FAILURES) {
          if (!isStale()) failSync("Lost contact with the sync service. Please try again.");
          return "STOPPED";
        }
        // Thrown so TanStack keeps polling and the last check stays as it was.
        throw error;
      }
    },
    [failSync]
  );

  // A final answer ends the run, and with it the slow-sync timer.
  const pollOnce = useCallback(
    async (startedAt: number) => {
      const check = await checkSyncStatus(startedAt);
      if (isFinalCheck(check) && pollRunRef.current === startedAt) {
        pollRunRef.current = null;
        setPollStartedAt(null);
      }
      return check;
    },
    [checkSyncStatus]
  );

  // Poll the Exposure sync status (TanStack Query) until it reaches a terminal state.
  // Intentionally UNBOUNDED in duration — a sync for a large org can run for many minutes, and
  // the old 40-iteration (~100s) cap silently stopped polling while leaving syncStatus on
  // IN_PROGRESS, so the card spun forever with a disabled Re-sync button and no recovery
  // short of a page reload. POLL_BACKOFF bounds the request rate instead of the runtime.
  // TanStack pauses the interval while the tab is hidden.
  useQuery({
    queryKey: ["exposure", "sync-status", pollStartedAt],
    queryFn: pollStartedAt === null ? skipToken : () => pollOnce(pollStartedAt),
    // Failures are counted per check above (MAX_CONSECUTIVE_POLL_FAILURES), not retried.
    retry: false,
    refetchInterval: (q) =>
      pollStartedAt === null || isFinalCheck(q.state.data) ? false : pollDelayFor(Date.now() - pollStartedAt),
  });

  // Advisory only: past SLOW_SYNC_NOTICE_MS the card says the sync is taking longer than usual.
  useEffect(() => {
    if (pollStartedAt === null) return;
    const timer = setTimeout(
      () => setSlowSync(true),
      Math.max(0, pollStartedAt + SLOW_SYNC_NOTICE_MS - Date.now())
    );
    return () => clearTimeout(timer);
  }, [pollStartedAt]);

  // Hydrate the Exposure connection state on load so "Connected" + the last sync result
  // persist across reloads. Resume polling if a sync was still in progress.
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await backendFetch(routes.api.exposureSyncStatus);
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        const d = json?.data?.[0] as ExposureStatusPayload | undefined;
        if (cancelled || !d) return;
        setExposure({
          hasCredentials: !!d.hasCredentials,
          syncStatus: d.syncStatus ?? "IDLE",
          syncMessage: d.syncMessage ?? null,
          lastSyncedAt: d.lastSyncedAt ?? null,
        });
        if (d.syncStatus === "IN_PROGRESS") pollExposureStatus();
      } catch {
        // leave Exposure as Not Connected on any hydration failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, pollExposureStatus]);

  // Connect: save credentials → start sync → poll status. Uses backendFetch (not apiCall) so the backend's
  // exact 403 "tournament organizations only" message reaches the toast instead of apiCall's generic
  // permission error. Resolves true once the sync has started.
  const connect = useCallback(
    async (apiKey: string, apiSecret: string): Promise<boolean> => {
      setConnecting(true);
      try {
        // 1) Save credentials.
        const settingsRes = await backendFetch(routes.api.exposureSettings, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey, apiSecret }),
        });
        const settingsJson = await settingsRes.json().catch(() => null);
        if (!settingsRes.ok) {
          toast.error(extractApiErrorMessage(settingsJson, "Couldn't save your Exposure credentials."));
          return false;
        }

        // 2) Start the sync. The empty JSON body is deliberate — the upstream schema
        // validates the body itself, so a bodyless POST is rejected outright.
        const syncRes = await backendFetch(routes.api.exposureSync, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        if (!syncRes.ok) {
          const syncJson = await syncRes.json().catch(() => null);
          toast.error(extractApiErrorMessage(syncJson, "Couldn't start the Exposure sync."));
          // Credentials were saved — reflect the connection even if the sync didn't start.
          setExposure((p) => ({ ...p, hasCredentials: true }));
          return false;
        }

        // 3) Connected — poll for the sync result.
        setExposure((p) => ({ ...p, hasCredentials: true, syncStatus: "IN_PROGRESS", syncMessage: null }));
        toast.success(settingsJson?.message || "Exposure connected");
        pollExposureStatus();
        return true;
      } catch {
        toast.error("Something went wrong. Please try again.");
        return false;
      } finally {
        setConnecting(false);
      }
    },
    [pollExposureStatus]
  );

  // Update now: POST /sync + polling. The IN_PROGRESS flip happens only after the backend accepts the start —
  // setting it up-front showed "Syncing…" for syncs the backend had rejected as duplicates.
  const resync = useCallback(async () => {
    setResyncing(true);
    try {
      const syncRes = await backendFetch(routes.api.exposureSync, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!syncRes.ok) {
        const syncJson = await syncRes.json().catch(() => null);
        const message = extractApiErrorMessage(syncJson, "Couldn't start the Exposure sync.");
        toast.error(message);
        setExposure((p) => ({ ...p, syncStatus: "FAILED", syncMessage: message }));
        return;
      }
      setExposure((p) => ({ ...p, syncStatus: "IN_PROGRESS", syncMessage: null }));
      pollExposureStatus();
    } catch {
      toast.error("Something went wrong. Please try again.");
      setExposure((p) => ({ ...p, syncStatus: "FAILED", syncMessage: null }));
    } finally {
      setResyncing(false);
    }
  }, [pollExposureStatus]);

  return { exposure, connecting, resyncing, slowSync, syncedThisVisit, connect, resync };
}
