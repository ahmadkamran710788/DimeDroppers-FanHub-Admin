"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  MODERATION_NOTE,
  reasonChip,
  type Chip,
  type ModeratedPhotoStatus,
  type StaffKind,
  type StaffRole,
} from "@/components/organization/moderation/data";
import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { FanWallDraftPage, FanWallItem, FanWallPage, PhotoboothReviewStatus } from "@/utils/types/fan-wall";
import type { GameRequest, GameRequestsResponse } from "@/utils/types/game-request";
import type { StaffPoolMember, StaffPoolResponse } from "@/utils/types/staff-pool";

// The wall is read whole (the API caps a page at 100), as on Recognition & Fan Wall.
const WALL_LIMIT = 100;
// Uploaded photos waiting for review or turned down: up to this many each.
const DRAFT_LIMIT = 100;
// Rejected game requests read per page, and pages at most.
const REQUEST_LIMIT = 100;
const REQUEST_PAGES = 5;

// One Fan Wall photo Fan Hub moderation has a say on: on the wall (the org can still remove it) or an upload in review.
export interface ModeratedPhoto {
  id: string;
  // A wall item can be taken off the wall; an upload in review can't be touched while moderation holds it.
  onWall: boolean;
  status: ModeratedPhotoStatus;
  imageUrl: string | null;
  fanName: string;
  source: "Fan upload" | "Photobooth";
  date: string;
  // Why it was hidden or reported (wall items only; uploads in review don't carry it yet).
  reason: Chip | null;
  // Reports on the photo; 0 when none or not known.
  reportCount: number;
}

// One fan Fan Hub moderation took off a role: out of the pool, or a game request turned down.
export interface ModeratedStaff {
  id: string;
  role: StaffRole;
  kind: StaffKind;
  fanName: string;
  fanEmail: string | null;
  // A request's game, e.g. "vs Sparks · Jan 12, 2026"; null for a pool row.
  game: string | null;
  note: string | null;
  date: string | null;
}

async function getJson<T>(endpoint: string): Promise<T | null> {
  try {
    const res = await backendFetch(endpoint, { headers: { Accept: "application/json" }, cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

const query = (params: Record<string, string | number | undefined>) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

const isModerated = (status: string | undefined): status is ModeratedPhotoStatus =>
  status === "PENDING" || status === "HIDDEN" || status === "REMOVED";

const wallPhoto = (item: FanWallItem): ModeratedPhoto | null => {
  if (!isModerated(item.moderationStatus)) return null;
  const upload = item.source === "UPLOAD" || (!item.photoboothJob && !!item.upload);
  return {
    id: item.id,
    onWall: true,
    status: item.moderationStatus,
    imageUrl: (upload ? item.upload?.imageUrl : item.photoboothJob?.resultUrl) ?? null,
    fanName: (upload ? item.upload?.fan?.name : item.photoboothJob?.fan.name) || "A fan",
    source: upload ? "Fan upload" : "Photobooth",
    date: item.createdAt,
    reason: reasonChip(item.moderation),
    reportCount: item.moderation?.reportCount ?? 0,
  };
};

async function loadPhotos(eventId?: string): Promise<ModeratedPhoto[] | null> {
  const draftsOf = (status: PhotoboothReviewStatus) =>
    getJson<{ data: FanWallDraftPage[] }>(
      `${routes.api.fanWallDrafts}?${query({ status, eventId, page: 1, limit: DRAFT_LIMIT })}`
    );
  const [wall, pending, rejected] = await Promise.all([
    getJson<{ data: FanWallPage[] }>(`${routes.api.fanWall}?${query({ page: 1, limit: WALL_LIMIT })}`),
    draftsOf("PENDING"),
    draftsOf("REJECTED"),
  ]);
  if (!wall && !pending && !rejected) return null;
  const photos = (wall?.data?.[0]?.items ?? []).map(wallPhoto).filter((p): p is ModeratedPhoto => !!p);
  // Accepted uploads are already on the wall; the others are listed while moderation holds them.
  for (const d of [...(pending?.data?.[0]?.items ?? []), ...(rejected?.data?.[0]?.items ?? [])]) {
    if (!isModerated(d.moderationStatus)) continue;
    photos.push({
      id: d.id,
      onWall: false,
      status: d.moderationStatus,
      imageUrl: d.imageUrl,
      fanName: d.fan?.name || "A fan",
      source: "Fan upload",
      date: d.createdAt,
      reason: null,
      reportCount: 0,
    });
  }
  return photos.sort((a, b) => b.date.localeCompare(a.date));
}

const gameLabel = (g: GameRequest["game"]) => {
  const day = new Date(g.start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return `${g.opponent ? `vs ${g.opponent}` : g.title} · ${day}`;
};

async function loadStaff(role: StaffRole): Promise<ModeratedStaff[] | null> {
  const poolEndpoint = role === "Scorekeeper" ? routes.api.listScorekeeperPool : routes.api.listVideographerPool;
  const requestEndpoint = role === "Scorekeeper" ? routes.api.listScorekeeperRequests : routes.api.listVideographerRequests;

  // The pool is read alongside the requests, not after them.
  const poolRead = getJson<StaffPoolResponse>(`${poolEndpoint}?${query({ status: "REVOKED" })}`);
  const requests: GameRequest[] = [];
  let requestsRead = false;
  for (let page = 1; page <= REQUEST_PAGES; page++) {
    const body = await getJson<GameRequestsResponse>(`${requestEndpoint}?${query({ status: "REJECTED", page, limit: REQUEST_LIMIT })}`);
    const data = body?.data?.[0];
    if (!data) break;
    requestsRead = true;
    requests.push(...data.items);
    if (data.pagination.isLast || page >= data.pagination.totalPages) break;
  }
  const pool = await poolRead;
  if (!pool && !requestsRead) return null;

  const poolRows = (Array.isArray(pool?.data) ? pool.data : [])
    .filter((m: StaffPoolMember) => m.status === "REVOKED")
    .map(
      (m): ModeratedStaff => ({
        id: `pool:${m.id}`,
        role,
        kind: "POOL",
        fanName: m.fan?.name || m.fan?.email || m.email || "A fan",
        fanEmail: m.fan?.email ?? m.email ?? null,
        game: null,
        note: null,
        date: m.respondedAt ?? m.invitedAt ?? null,
      })
    );
  const requestRows = requests
    .filter((r) => r.reviewNote?.startsWith(MODERATION_NOTE))
    .map(
      (r): ModeratedStaff => ({
        id: `request:${r.id}`,
        role,
        kind: "REQUEST",
        fanName: r.fan.name || r.fan.email || "A fan",
        fanEmail: r.fan.email,
        game: gameLabel(r.game),
        note: r.reviewNote,
        date: r.reviewedAt ?? r.createdAt,
      })
    );
  return [...poolRows, ...requestRows].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

interface Loaded<T> {
  key: string;
  rows: T[] | null;
}

// What Fan Hub moderation did on the org's side (FANHUB_MODERATION_ADMIN.md §8–9): Fan Wall photos waiting for the
// photo check, hidden or removed, and the scorekeepers / videographers it took off the pools or their game requests.
// Read-only but for one action the org already has: taking a photo off its wall. Only Fan Hub moderation brings a
// hidden or removed photo, or a removed fan, back.
export function useModeration(eventId?: string) {
  const [version, setVersion] = useState(0);
  const photoKey = `${eventId ?? ""}|${version}`;
  const [photos, setPhotos] = useState<Loaded<ModeratedPhoto> | null>(null);
  const [scorekeepers, setScorekeepers] = useState<Loaded<ModeratedStaff> | null>(null);
  const [videographers, setVideographers] = useState<Loaded<ModeratedStaff> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPhotos(eventId).then((rows) => !cancelled && setPhotos({ key: photoKey, rows }));
    return () => {
      cancelled = true;
    };
  }, [eventId, photoKey]);

  const staffKey = String(version);
  useEffect(() => {
    let cancelled = false;
    loadStaff("Scorekeeper").then((rows) => !cancelled && setScorekeepers({ key: staffKey, rows }));
    loadStaff("Videographer").then((rows) => !cancelled && setVideographers({ key: staffKey, rows }));
    return () => {
      cancelled = true;
    };
  }, [staffKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // Takes a photo off the org's wall (DELETE /fan-wall/items/:id). 404: already gone.
  const removeFromWall = useCallback(
    async (itemId: string) => {
      try {
        const res = await backendFetch(routes.api.fanWallItem(itemId), { method: "DELETE", cache: "no-store" });
        if (res.ok || res.status === 404) {
          toast.success("Removed from the fan wall");
          reload();
          return true;
        }
        const json = await res.json().catch(() => null);
        toast.error(json?.message || "Couldn't remove the photo.");
      } catch {
        toast.error("Please check your network and try again.");
      }
      return false;
    },
    [reload]
  );

  const current = <T,>(loaded: Loaded<T> | null, key: string) => (loaded?.key === key ? loaded : null);
  const p = current(photos, photoKey);
  const s = current(scorekeepers, staffKey);
  const v = current(videographers, staffKey);
  return {
    photos: p?.rows ?? [],
    photosLoading: !p,
    photosError: p && !p.rows ? "Couldn't load your Fan Wall." : null,
    scorekeepers: s?.rows ?? [],
    scorekeepersLoading: !s,
    scorekeepersError: s && !s.rows ? "Couldn't load your scorekeepers." : null,
    videographers: v?.rows ?? [],
    videographersLoading: !v,
    videographersError: v && !v.rows ? "Couldn't load your videographers." : null,
    removeFromWall,
    reload,
  };
}
