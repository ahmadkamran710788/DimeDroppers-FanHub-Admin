"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import SearchInput from "@/components/common/search-input";
import { GameRow, PICKER_ROW, SelectAllRow, pickerDetails } from "@/components/organization/buy-tickets/game-picker";
import apiCall from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { ExposureEvent, ExposureEventsResponse, ExposureGame, ExposureListResponse } from "@/utils/types/exposure-event";
import type { TicketGamesPage, TicketScheduleGame } from "@/utils/types/tickets";

const EVENTS_PAGE_SIZE = 20;
// The API caps the games page at 100; an event rarely has more.
const GAMES_PAGE_SIZE = 100;
const SEARCH_DELAY_MS = 300;

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// A game without an end time is taken as over this long after its start.
const GAME_LENGTH_MS = 3 * 60 * 60 * 1000;

// `start` and `end` are the venue's wall-clock time written with a "Z"; `utcTime` is the real start. The real
// end is `end` moved by the same offset.
const realStart = (g: ExposureGame) => new Date(g.utcTime || g.start).getTime();
const realEnd = (g: ExposureGame) =>
  g.end ? new Date(g.end).getTime() + (realStart(g) - new Date(g.start).getTime()) : realStart(g) + GAME_LENGTH_MS;

// Figma 10.3's field label (white Inter Medium 16/24) and muted line.
const LABEL = "text-base font-medium leading-6 text-white";
const MUTED = "text-sm leading-5 text-[#ffffff99]";

export interface PickedEvent {
  id: string;
  name: string;
}

interface EventGamePickerProps {
  // The campaign's event: a tournament campaign belongs to one event.
  event: PickedEvent | null;
  onEventChange: (event: PickedEvent | null) => void;
  // Editing: the campaign's event can't change, only its games.
  eventLocked?: boolean;
  // The campaign being edited, so its own games stay pickable.
  campaignId?: string;
  selected: string[];
  onChange: (ids: string[]) => void;
  eventError?: string;
}

// Step 1: the tournament's events (GET /exposure/events, newest first, searchable, 20 at a time).
function EventList({ onPick }: { onPick: (event: PickedEvent) => void }) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [events, setEvents] = useState<ExposureEvent[]>([]);
  const [isLast, setIsLast] = useState(true);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setSearch(query.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(t);
  }, [query]);

  const key = `${page}|${search}`;
  useEffect(() => {
    let cancelled = false;
    apiCall<ExposureEventsResponse>({
      endpoint: routes.api.listExposureEvents,
      method: "GET",
      data: { page, limit: EVENTS_PAGE_SIZE, ...(search && { search }) },
    }).then((result) => {
      if (cancelled) return;
      const body = result.success ? result.data?.data?.[0] : undefined;
      setEvents((prev) => (page === 1 ? (body?.items ?? []) : [...prev, ...(body?.items ?? [])]));
      setIsLast(body ? body.pagination.isLast : true);
      setLoadedKey(key);
    });
    return () => {
      cancelled = true;
    };
  }, [key, page, search]);

  const loading = loadedKey !== key;

  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        placeholder="Search events..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1);
        }}
        aria-label="Search events"
      />
      <div className="flex flex-col max-h-72 overflow-y-auto overscroll-contain panel-scroll">
        {loading && page === 1 ? (
          <Loader className="mx-auto my-4" />
        ) : events.length === 0 ? (
          <p className={cn(MUTED, "py-2")}>{search ? "No events match your search." : "No events synced yet."}</p>
        ) : (
          events.map((e) => (
            // A clickable row (picks the event), not an action button.
            <button key={e.id} type="button" onClick={() => onPick({ id: e.id, name: e.name })} className={PICKER_ROW}>
              <span className="flex flex-col gap-1 min-w-0">
                <span className="text-base font-semibold leading-6 text-white break-words">{e.name}</span>
                <span className="text-xs leading-[19px] text-[#ffffff99]">
                  {[fmtDate(e.startDate), [e.city, e.state].filter(Boolean).join(", "), `${e.gameCount} games`].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
      {!isLast && events.length > 0 && (
        <Button
          variant="glass"
          size="compact"
          label={loading ? "Loading…" : "Load more events"}
          onClick={() => setPage((p) => p + 1)}
          disabled={loading}
          className="self-center px-4"
        />
      )}
    </div>
  );
}

// A game of the event, with what the tickets API knows of it (campaign), when it knows.
type EventGame = ExposureGame & { campaign: TicketScheduleGame["campaign"] };

// Step 2: the picked event's games. The list comes from GET /exposure/events/{id}/games (its ids are
// the tickets API's game ids); GET /tickets/games?eventId= (the event's games only) adds each game's
// campaign, joined by id.
function EventGames({ eventId, campaignId, selected, onChange }: { eventId: string; campaignId?: string; selected: string[]; onChange: (ids: string[]) => void }) {
  const [loaded, setLoaded] = useState<{ eventId: string; games: EventGame[]; at: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiCall<ExposureListResponse<ExposureGame>>({ endpoint: routes.api.exposureEventGames(eventId), method: "GET" }),
      apiCall<{ data: TicketGamesPage[] }>({
        endpoint: routes.api.ticketGames,
        method: "GET",
        data: { eventId, page: 1, limit: GAMES_PAGE_SIZE, status: "all" },
      }),
    ]).then(([games, tickets]) => {
      if (cancelled) return;
      const campaignOf = new Map((tickets.success ? (tickets.data?.data?.[0]?.items ?? []) : []).map((g) => [g.id, g.campaign]));
      setLoaded({
        eventId,
        games: (games.success ? (games.data?.data ?? []) : []).map((g) => ({ ...g, campaign: campaignOf.get(g.id) ?? null })),
        at: Date.now(),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  if (loaded?.eventId !== eventId) return <Loader className="mx-auto my-4" />;
  const games = [...loaded.games].sort((a, b) => realStart(a) - realStart(b));

  // Why a game can't be picked: it sells through another active campaign, or it has started (live until its
  // end, then ended).
  const blockedBy = (g: EventGame) =>
    g.campaign && g.campaign.status === "ACTIVE" && g.campaign.id !== campaignId
      ? `In ${g.campaign.title}`
      : realStart(g) <= loaded.at && !selected.includes(g.id)
        ? realEnd(g) > loaded.at
          ? "Live"
          : "Ended"
        : null;
  const pickable = games.filter((g) => !blockedBy(g)).map((g) => g.id);
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  if (games.length === 0) return <p className={MUTED}>No games synced for this event.</p>;
  return (
    <div className="flex flex-col">
      <SelectAllRow pickable={pickable} selected={selected} total={games.length} onChange={onChange} />
      {games.map((g) => {
        // The picker's shape: an exposure game may have no title.
        const game = { ...g, title: g.title ?? "", utcTime: g.utcTime || g.start, blocked: blockedBy(g) ?? undefined };
        return (
        <GameRow
          key={g.id}
          game={game}
          name={g.title || (g.opponent ? `vs ${g.opponent}` : "Game")}
          details={pickerDetails(game, [g.location])}
          checked={selected.includes(g.id)}
          onToggle={() => toggle(g.id)}
        />
        );
      })}
    </div>
  );
}

// Tournament version of the campaign's games: pick one event first, then games of that event (a
// tournament campaign belongs to a single event). Editing keeps the campaign's event.
export default function EventGamePicker({
  event,
  onEventChange,
  eventLocked = false,
  campaignId,
  selected,
  onChange,
  eventError,
}: EventGamePickerProps) {
  return (
    <div className="w-full flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className={LABEL}>Event *</span>
        {event ? (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[8px] bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
            <span className="flex items-center gap-2 min-w-0">
              <Check className="size-4 shrink-0 text-[#73e599]" strokeWidth={3} />
              <span className="text-base font-semibold leading-6 text-white break-words">{event.name}</span>
            </span>
            {!eventLocked && (
              <Button
                variant="glass"
                size="compact"
                label="Change"
                onClick={() => {
                  onEventChange(null);
                  // Games belong to one event, so a new event starts with none picked.
                  onChange([]);
                }}
                className="shrink-0 px-4"
              />
            )}
          </div>
        ) : (
          <EventList onPick={onEventChange} />
        )}
        {eventError && <p className="text-sm text-error">{eventError}</p>}
      </div>

      {event && <EventGames eventId={event.id} campaignId={campaignId} selected={selected} onChange={onChange} />}
    </div>
  );
}
