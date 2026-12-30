"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import FiltersPopover from "@/components/common/filters-popover";
import GenericTable, { type Column } from "@/components/common/generic-table";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";

// Figma shows 8 rows a page ("Showing 1 to 8 of 12 players").
const PAGE_SIZE = 8;

// One Filters field: a Select of the values the rows have for it (e.g. Status: Active, Invited).
export interface PeopleFilter<T> {
  label: string;
  value: (row: T) => string;
}

const FILTER_LABEL = "text-white leading-6";

interface PeopleListProps<T> {
  rows: T[];
  columns: Column<T>[];
  getKey: (row: T) => string;
  // Text fields matched by the search box.
  searchFields: (row: T) => string[];
  // Plural noun for the search label and footer, e.g. "players".
  noun: string;
  // The button after Filters (e.g. "Add Player").
  action?: ReactNode;
  // Shows a spinner in place of the rows while they load.
  loading?: boolean;
  // The Filters popover's fields. Without any, Filters is shown but can't be opened.
  filters?: PeopleFilter<T>[];
}

// One Team detail tab (Figma 3.4–3.6): search, Filters and the tab's button 24px apart, then the table and its
// "Showing x to y" bar. Filters narrows the rows on the page by the given fields (the API has no filters for them).
export default function PeopleList<T>({
  rows,
  columns,
  getKey,
  searchFields,
  noun,
  action,
  loading = false,
  filters = [],
}: PeopleListProps<T>) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  // Applied filter values, and the ones being picked in the open popover (by field label; "" = all).
  const [applied, setApplied] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});

  const matches = (r: T, q: string, chosen: Record<string, string>) =>
    (!q || searchFields(r).some((v) => v.toLowerCase().includes(q))) &&
    filters.every((f) => !chosen[f.label] || f.value(r) === chosen[f.label]);

  // "1 player" / "12 players"; "staff" stays "staff".
  const count = (n: number) => `${n} ${n === 1 ? noun.replace(/s$/, "") : noun}`;
  const q = query.trim().toLowerCase();
  const filtered = rows.filter((r) => matches(r, q, applied));
  const draftCount = rows.filter((r) => matches(r, q, draft)).length;
  const activeCount = Object.values(applied).filter(Boolean).length;

  // Each field's choices: the values the rows have, in order.
  const options = useMemo(
    () =>
      filters.map((f) =>
        [...new Set(rows.map(f.value).filter(Boolean))].sort((a, b) => a.localeCompare(b))
      ),
    [filters, rows]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, filtered.length);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
        <SearchInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label={`Search ${noun}`}
        />
        <div className="flex max-sm:flex-wrap gap-4 sm:gap-6 shrink-0">
          {filters.length > 0 ? (
            <FiltersPopover
              activeCount={activeCount}
              onClear={() => setDraft({})}
              onCancel={() => setDraft(applied)}
              applyLabel={`Show ${count(draftCount)}`}
              onApply={() => {
                setApplied(draft);
                setPage(1);
              }}
            >
              {filters.map((f, i) => (
                <Select
                  key={f.label}
                  label={f.label}
                  labelClassName={FILTER_LABEL}
                  name={`filter-${f.label.toLowerCase()}`}
                  value={draft[f.label] ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, [f.label]: e.target.value }))}
                  options={[
                    { label: `All ${f.label.toLowerCase()}${f.label.endsWith("s") ? "es" : "s"}`, value: "" },
                    ...options[i].map((v) => ({ label: v, value: v })),
                  ]}
                />
              ))}
            </FiltersPopover>
          ) : (
            <Button
              variant="glass"
              label="Filters"
              icon={<Image src="/icons/icon-filter.svg" alt="" width={24} height={24} className="size-6" />}
              className="w-[112px] justify-start"
              disabled
            />
          )}
          {action}
        </div>
      </div>
      <div className="flex flex-col">
        <GenericTable
          stacked="wide"
          loading={loading}
          columns={columns}
          rows={visible}
          getKey={getKey}
          // Figma draws the header's rule inside its 40px cells.
          headerClassName="border-b-0"
          headerCellClassName="shadow-[inset_0px_-1px_0px_0px_#ffffff33]"
          empty={rows.length === 0 ? `No ${noun} yet.` : `No ${noun} match your search.`}
        />
        {!loading && filtered.length > 0 && (
          <Pagination
            page={currentPage}
            pageCount={pageCount}
            onChange={setPage}
            summary={`Showing ${from} to ${to} of ${count(filtered.length)}`}
          />
        )}
      </div>
    </>
  );
}
