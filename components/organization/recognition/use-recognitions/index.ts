"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { bodyOf } from "@/components/organization/recognition/recognition-api";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { Paged, PlayerRecognitionRow, Recognition, RecognitionStatus } from "@/utils/types/recognition";

// The API caps a page at 100; the posts page loads one full page per category.
const LIMIT = 100;

// The kinds the posts page lists. The API answers one category per request, and a request without one returns
// player recognitions only, so "All" asks for each and merges them.
export type PostsCategory = "PLAYER" | "DONOR" | "SPONSOR";
export const POSTS_CATEGORIES: PostsCategory[] = ["PLAYER", "DONOR", "SPONSOR"];

// The organisation's recognitions (GET /fanhub/org/recognitions?category=), newest first, optionally by
// category, status and (a tournament) by event, with publish / unpublish (a full PATCH) and delete. apiCall
// toasts failures.
export function useRecognitions(status: RecognitionStatus | "", eventId?: string, category: PostsCategory | "" = "") {
  const [loaded, setLoaded] = useState<{ key: string; items: Recognition[] | null } | null>(null);
  const [version, setVersion] = useState(0);
  const key = `${category}|${status}|${eventId ?? ""}|${version}`;

  useEffect(() => {
    let cancelled = false;
    const load = (c: PostsCategory) =>
      apiCall<{ data: Paged<Recognition>[] }>({
        endpoint: routes.api.recognitions,
        method: "GET",
        data: { page: 1, limit: LIMIT, category: c, ...(status && { status }), ...(eventId && { eventId }) },
      });
    Promise.all((category ? [category] : POSTS_CATEGORIES).map(load)).then((results) => {
      if (cancelled) return;
      // Fails only when every request failed; a kind that couldn't load is left out of "All".
      const ok = results.filter((r) => r.success);
      const items = ok
        .flatMap((r) => r.data?.data?.[0]?.items ?? [])
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setLoaded({ key, items: ok.length ? items : null });
    });
    return () => {
      cancelled = true;
    };
  }, [key, category, status, eventId]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = loaded?.key === key ? loaded : null;

  const setRecognitionStatus = async (r: PlayerRecognitionRow, next: RecognitionStatus) => {
    const result = await apiCall({
      endpoint: routes.api.recognition(r.id),
      method: "PATCH",
      data: { ...bodyOf(r, next) },
      showSuccessToast: true,
      successMessage: next === "PUBLISHED" ? "Recognition published" : "Recognition unpublished",
    });
    if (result.success) reload();
  };

  const remove = async (r: Recognition) => {
    const result = await apiCall({
      endpoint: routes.api.recognition(r.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: "Recognition deleted",
    });
    // A donor or sponsor card disappears by itself when its donation is refunded or its order ends (404).
    if (!result.success && result.status === 404) toast("This card is no longer available.");
    if (result.success || result.status === 404) reload();
    return result.success || result.status === 404;
  };

  return {
    recognitions: current?.items ?? [],
    loading: !current,
    failed: !!current && current.items === null,
    reload,
    setStatus: setRecognitionStatus,
    remove,
  };
}
