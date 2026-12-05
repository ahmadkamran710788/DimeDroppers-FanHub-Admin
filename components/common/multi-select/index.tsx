"use client";

import { cn } from "@/utils/cn";
import { ChevronDown, Plus } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Checkbox from "@/components/common/checkbox";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";
import Loader from "@/components/common/loader";

// Every option at once, as opposed to a list of picked values.
export const ALL = "ALL";
export type MultiSelectValue = typeof ALL | string[];

export interface MultiSelectOption {
  label: string;
  value: string;
  // A muted second line, e.g. a store's city.
  hint?: string;
  // Shown before the text, e.g. an organization's logo.
  icon?: ReactNode;
  // A small grey tag after the text, e.g. "In your organizations".
  badge?: string;
}

interface MultiSelectProps {
  label: string;
  // Muted text beside the label (wrapping under it when there's no room), read out as the field's description.
  labelHint?: ReactNode;
  name: string;
  value: MultiSelectValue;
  onChange: (value: MultiSelectValue) => void;
  options: MultiSelectOption[];
  // Adds a first row that picks every option at once (e.g. "All my locations").
  allLabel?: string;
  // The most options that can be picked one by one; All has no limit.
  max?: number;
  // The field's text for several picks; "3 selected" by default.
  countLabel?: (count: number) => string;
  error?: string;
  placeholder?: string;
  // The filter box's hint, e.g. "Search your locations"; "Search" by default.
  searchPlaceholder?: string;
  className?: string;
  labelClassName?: string;
  // Extra utilities for the field (e.g. a white fill).
  selectClassName?: string;
  disabled?: boolean;
  // "light" (default): light-grey field. "dark": translucent field with white text on dark cards.
  variant?: "light" | "dark";
  // Lists only the first this many matches (e.g. a state's 1,500 cities); the rest show as the search narrows.
  maxShown?: number;
  // Set: a search that matches no option exactly offers it as a new pick (e.g. a town missing from a list),
  // passed here; the caller adds it to `value` and to `options` (the field shows labels from `options`).
  onCreate?: (text: string) => void;
  // That row's text; `Add "text"` by default.
  createLabel?: (text: string) => string;
  // Set: the caller searches (e.g. on the server) and passes the results as `options`; the filter box is always
  // shown, nothing is filtered here, and closing the list sends "". Pass a stable function (a state setter).
  onSearch?: (text: string) => void;
  // The options are being fetched: the list shows a loader.
  loading?: boolean;
  // The list's text when there is no option; "No matches" by default.
  emptyText?: string;
  // A muted line above the options, e.g. what the list is searching.
  listHint?: ReactNode;
  // A muted line under the options, e.g. that only the first results are shown.
  footer?: ReactNode;
}

// A filter box appears above lists longer than this.
const FILTER_FROM = 8;

// Dropdown field for picking several options (or All), with checkboxes in the shared navy panel. It looks
// and works like Select, but the panel stays open while picking. Picking one option while All is on starts
// a new pick from it.
export default function MultiSelect({
  label,
  labelHint,
  name,
  value,
  onChange,
  options,
  allLabel,
  max,
  countLabel,
  error,
  placeholder,
  searchPlaceholder = "Search",
  className,
  labelClassName,
  selectClassName,
  disabled,
  variant = "light",
  maxShown,
  onCreate,
  createLabel = (text) => `Add "${text}"`,
  onSearch,
  loading = false,
  emptyText = "No matches",
  listHint,
  footer,
}: MultiSelectProps) {
  const dark = variant === "dark";
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Index of the highlighted row while the list is open (All, when shown, is row 0).
  const [active, setActive] = useState(0);
  // Why the last pick was refused (over `max`).
  const [notice, setNotice] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const filterRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const rowId = (index: number) => `${listId}-${index}`;
  const hintId = `${name}-label-hint`;
  const labelEl = (
    <label htmlFor={name} className={cn("text-base font-medium text-midnight-navy", labelClassName)}>
      {label}
    </label>
  );

  const all = value === ALL;
  const picked = new Set(all ? [] : value);
  const remote = Boolean(onSearch);
  // A list that takes new picks or searches elsewhere always has the box: typing is how they're found.
  const filterable = options.length > FILTER_FROM || Boolean(onCreate) || remote;
  const needle = query.trim().toLowerCase();
  const matches =
    needle && !remote ? options.filter((o) => `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(needle)) : options;
  // While loading, no row is shown (nor highlighted).
  const shown = loading ? [] : maxShown !== undefined ? matches.slice(0, maxShown) : matches;
  const hiddenCount = loading ? 0 : matches.length - shown.length;
  const withAll = Boolean(allLabel) && !needle;
  // The "Add …" row, after the options, when the search names none of them exactly.
  const creatable =
    Boolean(onCreate) && !remote && Boolean(needle) && !options.some((o) => o.label.toLowerCase() === needle);
  const createRow = shown.length + (withAll ? 1 : 0);
  const rowCount = createRow + (creatable ? 1 : 0);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setNotice("");
    onSearch?.("");
  }, [onSearch]);

  function openList() {
    setActive(0);
    setOpen(true);
    // Safari doesn't focus a button on click; the keyboard handling below needs the focus.
    triggerRef.current?.focus({ preventScroll: true });
  }

  // A long list opens with the filter box focused, so typing narrows it straight away.
  useEffect(() => {
    if (open && filterable) filterRef.current?.focus({ preventScroll: true });
  }, [open, filterable]);

  // Keep the highlighted row in view as the arrow keys move through a long list.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  function toggleAll() {
    setNotice("");
    onChange(all ? [] : ALL);
  }

  function toggle(option: MultiSelectOption) {
    if (picked.has(option.value)) {
      setNotice("");
      onChange([...picked].filter((v) => v !== option.value));
      return;
    }
    if (max !== undefined && picked.size >= max) {
      setNotice(`Select up to ${max}${allLabel ? `, or ${allLabel}` : ""}`);
      return;
    }
    setNotice("");
    onChange([...picked, option.value]);
  }

  function create() {
    if (max !== undefined && picked.size >= max) {
      setNotice(`Select up to ${max}${allLabel ? `, or ${allLabel}` : ""}`);
      return;
    }
    setNotice("");
    onCreate?.(query.trim());
    setQuery("");
    setActive(0);
  }

  function pickRow(row: number) {
    if (withAll && row === 0) toggleAll();
    else if (creatable && row === createRow) create();
    else {
      const option = shown[row - (withAll ? 1 : 0)];
      if (option) toggle(option);
    }
  }

  // WAI-ARIA combobox: the arrow keys move the highlight, Enter (or Space on the field) ticks it. Shared by
  // the field and the filter box, where Space types instead.
  function onKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(i + 1, rowCount - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        pickRow(active);
        break;
      case " ":
        if (e.currentTarget === triggerRef.current) {
          e.preventDefault();
          pickRow(active);
        }
        break;
      case "Escape":
        e.preventDefault();
        // Stops a surrounding Modal (which listens on document) from closing too.
        e.stopPropagation();
        close();
        triggerRef.current?.focus();
        break;
      case "Tab":
        close();
        break;
    }
  }

  const pickedLabel = options.find((o) => picked.has(o.value))?.label;
  const fieldText = all
    ? allLabel
    : picked.size === 1 && pickedLabel
      ? pickedLabel
      : picked.size > 0
        ? (countLabel?.(picked.size) ?? `${picked.size} selected`)
        : undefined;

  // Keyed by its value, not its place: filtering moves rows, and a reused row would fade its box between
  // the old row's state and its own.
  const row = (
    key: string,
    index: number,
    checked: boolean,
    text: string,
    onPick: () => void,
    { hint, icon, badge }: Partial<MultiSelectOption> = {}
  ) => (
    <li
      key={key}
      id={rowId(index)}
      role="option"
      aria-selected={checked}
      // Keep focus on the field (or the filter box) so the keyboard handling keeps working.
      onMouseDown={(e) => e.preventDefault()}
      onMouseEnter={() => setActive(index)}
      onClick={onPick}
      className={cn(MENU_ITEM, "flex items-center gap-3 cursor-pointer whitespace-normal", index === active && "bg-white/10")}
    >
      <Checkbox variant="violet" checked={checked} />
      {icon}
      <span className="min-w-0 flex-1 flex flex-col">
        <span className={cn(checked && "font-semibold")}>{text}</span>
        {hint && <span className="text-xs text-white/60">{hint}</span>}
      </span>
      {badge && (
        <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/70">{badge}</span>
      )}
    </li>
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {labelHint ? (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {labelEl}
          <span id={hintId}>{labelHint}</span>
        </div>
      ) : (
        labelEl
      )}
      <div className="relative flex items-center">
        <button
          ref={triggerRef}
          id={name}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && rowCount > 0 ? rowId(active) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={labelHint ? hintId : undefined}
          disabled={disabled}
          onClick={() => (open ? close() : openList())}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full h-12 rounded-[8px] text-base font-medium leading-normal px-4 outline-none border flex items-center text-left",
            dark
              ? "bg-white/[0.06] text-white border-white/15"
              : "bg-[#F5F6F8] text-midnight-navy border-[rgba(11,28,45,0.12)]",
            "focus:border-steel-blue transition-colors cursor-pointer",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            selectClassName,
            // Room for the chevron; after selectClassName so a caller's px-* can't take it away.
            "pr-10",
            error && "border-error focus:border-error"
          )}
        >
          <span className={cn("min-w-0 truncate", !fieldText && (dark ? "text-white/50" : "text-midnight-navy/50"))}>
            {fieldText ?? placeholder}
          </span>
        </button>
        <ChevronDown
          className={cn(
            "absolute right-3 w-5 h-5 pointer-events-none transition-transform",
            open && "rotate-180",
            dark ? "text-white" : "text-midnight-navy"
          )}
          strokeWidth={2}
        />
      </div>
      {error && <p className="text-sm text-error">{error}</p>}

      {open && (
        <FloatingPanel anchorRef={triggerRef} onClose={close} align="start" className="max-w-[min(420px,calc(100vw-16px))]">
          {filterable && (
            <div className="p-2 border-b border-white/10 flex flex-col gap-2">
              {/* Inside a common control, so a bare input is fine; it only filters the list. */}
              <input
                ref={filterRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                  onSearch?.(e.target.value);
                }}
                onKeyDown={onKeyDown}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label.toLowerCase()}`}
                aria-controls={listId}
                aria-activedescendant={rowCount > 0 ? rowId(active) : undefined}
                className="w-full h-9 rounded-[6px] bg-white/10 px-3 text-sm text-white placeholder:text-white/50 outline-none"
              />
              {listHint && <p className="px-1 text-xs text-white/60">{listHint}</p>}
            </div>
          )}
          {!filterable && listHint && <p className="px-4 py-2 text-xs text-white/60 border-b border-white/10">{listHint}</p>}
          <ul id={listId} role="listbox" aria-multiselectable aria-label={label} className="max-h-[320px] overflow-y-auto">
            {withAll && allLabel && row(ALL, 0, all, allLabel, toggleAll)}
            {shown.map((o, i) =>
              row(`option-${o.value}`, i + (withAll ? 1 : 0), picked.has(o.value), o.label, () => toggle(o), o)
            )}
            {creatable && (
              <li
                key="create"
                id={rowId(createRow)}
                role="option"
                aria-selected={false}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(createRow)}
                onClick={create}
                className={cn(
                  MENU_ITEM,
                  "flex items-center gap-3 cursor-pointer whitespace-normal text-[#c9b8ff]",
                  createRow === active && "bg-white/10"
                )}
              >
                <Plus className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
                <span className="min-w-0 break-words">{createLabel(query.trim())}</span>
              </li>
            )}
            {loading ? (
              <li aria-busy>
                <Loader className="py-6" />
              </li>
            ) : (
              shown.length === 0 &&
              !creatable && <li className={cn(MENU_ITEM, "text-white/60 whitespace-normal")}>{emptyText}</li>
            )}
          </ul>
          {hiddenCount > 0 && (
            <p className="px-4 py-2 text-xs text-white/60 border-t border-white/10">
              {`Keep typing to see ${hiddenCount.toLocaleString("en-US")} more`}
            </p>
          )}
          {footer && !loading && <p className="px-4 py-2 text-xs text-white/60 border-t border-white/10">{footer}</p>}
          {notice && (
            <p role="status" className="px-4 py-2 text-xs text-[#f0c36a] border-t border-white/10">
              {notice}
            </p>
          )}
        </FloatingPanel>
      )}
    </div>
  );
}
