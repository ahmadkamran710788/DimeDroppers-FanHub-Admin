"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";
import Input from "@/components/common/input";
import TeamAvatar from "@/components/common/team-avatar";
import { searchOpponents } from "@/components/organization/schedule/game-form-page/opponent-data";
import { cn } from "@/utils/cn";
import type { OpponentSchoolRef, ScheduleOpponent } from "@/utils/types/schedule";

// Wait this long after the last key before searching.
const SEARCH_DELAY = 250;
// Load the next page when the list is scrolled this close to its end, in px.
const LOAD_MORE_EDGE = 48;

interface OpponentPickerProps {
  // The field's text: what the organiser typed, or the picked organisation's name.
  value: string;
  // The organisation picked from the list; null while the opponent is free text.
  picked: OpponentSchoolRef | null;
  // The organiser's own school, left out of the list (a school can't play itself).
  excludeId?: string | null;
  error?: string;
  labelClassName?: string;
  // Typing turns the opponent back into free text.
  onType: (text: string) => void;
  onPick: (school: ScheduleOpponent) => void;
}

const place = (school: ScheduleOpponent) => [school.city, school.state].filter(Boolean).join(", ");

// The Opponent field: type a name, and organisations on Fan Hub that match open under it. Picking one maps the
// game to its team (the backend matches both teams from the sport, level and gender); a name that isn't on
// Fan Hub is saved as typed, as before.
export default function OpponentPicker({
  value,
  picked,
  excludeId,
  error,
  labelClassName,
  onType,
  onPick,
}: OpponentPickerProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const optionId = (i: number) => `${listId}-option-${i}`;

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ScheduleOpponent[]>([]);
  const [page, setPage] = useState(1);
  const [isLast, setIsLast] = useState(true);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  // Bumped by every new search, so an older answer that arrives late is dropped.
  const searches = useRef(0);

  const query = value.trim();

  useEffect(() => {
    if (!open) return;
    const searchId = ++searches.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await searchOpponents(query, 1);
        if (searchId !== searches.current) return;
        setItems(result.items);
        setIsLast(result.isLast);
        setPage(1);
        setFailed(false);
        setActive(0);
      } catch {
        if (searchId !== searches.current) return;
        setItems([]);
        setFailed(true);
      } finally {
        if (searchId === searches.current) setLoading(false);
      }
    }, SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [open, query]);

  const loadMore = async () => {
    if (loading || isLast) return;
    const searchId = searches.current;
    setLoading(true);
    try {
      const result = await searchOpponents(query, page + 1);
      if (searchId !== searches.current) return;
      setItems((prev) => [...prev, ...result.items.filter((item) => !prev.some((p) => p.id === item.id))]);
      setPage(page + 1);
      setIsLast(result.isLast);
    } catch {
      // The organiser can scroll again to retry.
    } finally {
      if (searchId === searches.current) setLoading(false);
    }
  };

  const close = useCallback(() => setOpen(false), []);
  const shown = items.filter((item) => item.id !== excludeId);

  const pick = (school: ScheduleOpponent) => {
    onPick(school);
    setOpen(false);
  };

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Enter never submits the page's form; it picks the highlighted organisation when the list is open.
    if (e.key === "Enter") e.preventDefault();
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open) {
      if (e.key === "ArrowDown") setOpen(true);
      return;
    }
    if (!shown.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + shown.length) % shown.length);
    } else if (e.key === "Enter") {
      pick(shown[Math.min(active, shown.length - 1)]);
    }
  }

  const onScroll = (e: React.UIEvent<HTMLUListElement>) => {
    const list = e.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight < LOAD_MORE_EDGE) void loadMore();
  };

  // A line under the list: still searching, the search failed, or nothing matched (the name is kept as typed).
  const note = loading
    ? "Searching…"
    : failed
      ? "Couldn't search organisations. Keep typing to try again."
      : !shown.length
        ? query
          ? `No organisation on Fan Hub matches "${query}". It's saved as typed.`
          : "No organisations to show."
        : null;

  return (
    <div ref={anchorRef}>
      <Input
        label="Opponent"
        required
        name="opponent"
        value={value}
        onChange={(e) => {
          onType(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search Fan Hub or type a name"
        autoComplete="off"
        icon={
          picked ? (
            <TeamAvatar name={picked.name ?? value} logo={picked.logoUrl} size={20} className="size-5" />
          ) : (
            <Search className="size-5" strokeWidth={2} aria-hidden />
          )
        }
        error={error}
        labelClassName={labelClassName}
        combobox={{ listId, expanded: open, activeId: shown.length ? optionId(active) : undefined }}
      />
      {open && (
        <FloatingPanel anchorRef={anchorRef} onClose={close} align="start">
          <ul
            id={listId}
            role="listbox"
            aria-label="Organisations on Fan Hub"
            onScroll={onScroll}
            className="max-h-[320px] overflow-y-auto"
          >
            {shown.map((school, i) => (
              <li
                key={school.id}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                // Keep focus in the field so typing and the arrow keys keep working.
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(school)}
                className={cn(
                  MENU_ITEM,
                  "flex items-center gap-3 cursor-pointer whitespace-normal",
                  i === active && "bg-white/[0.06]",
                )}
              >
                <TeamAvatar name={school.name} logo={school.logoUrl} size={32} className="size-8" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{school.name}</span>
                  {place(school) && <span className="truncate text-xs text-white/60">{place(school)}</span>}
                </span>
              </li>
            ))}
          </ul>
          {note && <p className="px-3 py-2.5 text-sm leading-5 text-white/60">{note}</p>}
        </FloatingPanel>
      )}
    </div>
  );
}
