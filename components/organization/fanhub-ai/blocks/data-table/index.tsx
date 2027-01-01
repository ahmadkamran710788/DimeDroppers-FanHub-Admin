"use client";

import { Fragment, useState } from "react";
import { UUID, fieldLabel, formatField } from "@/components/organization/fanhub-ai/data";
import { STATUS_FIELD_KEYS } from "@/components/organization/fanhub-ai/item-summary";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import { cn } from "@/utils/cn";

type Item = Record<string, unknown>;

// The first of these an item has names the row, in the first (widest) column.
const TITLE_KEYS = ["name", "title", "label", "fullName", "teamName", "campaignName"];
// Besides the title, this many short columns fit the conversation; the rest open with the row.
const MAX_COLUMNS = 4;
// A column whose values run longer than this (a list of coaches, a description) is left to the row's details.
const MAX_CELL_CHARS = 24;
// Figma's column widths (12px cell padding included); other text columns fit their longest value.
const WIDTH: Record<string, string> = { level: "w-[128px]", sport: "w-[112px]", gender: "w-[80px]" };
// A number column: right-aligned in a 96px cell, or a 120px one when an amount is too long for it ("$1,060,195.00").
const NUMBER_WIDTH = "w-[96px]";
const LONG_NUMBER_WIDTH = "w-[120px]";
const MAX_NUMBER_CHARS = 9;

const isUrl = (value: unknown) => typeof value === "string" && /^https?:\/\//i.test(value);
const hidden = (key: string, value: unknown) =>
  key === "id" || key === "timezone" || (typeof value === "string" && (UUID.test(value) || isUrl(value)));
const isCell = (value: unknown) =>
  value === null || value === undefined || typeof value === "string" || typeof value === "number" || typeof value === "boolean";

interface Column {
  key: string;
  numeric: boolean;
  // A number column with an amount too long for the 72px cell.
  long: boolean;
}

// The table's columns, in the order the API sent the keys: the title, then up to four short plain values.
function columnsOf(items: Item[], zone: string | null): { title: string | null; columns: Column[] } {
  const keys = [...new Set(items.flatMap((item) => Object.keys(item)))];
  const usable = keys.filter((key) =>
    items.every((item) => isCell(item[key]) && !(item[key] !== null && item[key] !== undefined && hidden(key, item[key])))
  );
  const title = TITLE_KEYS.find((key) => usable.includes(key)) ?? usable.find((key) => items.some((item) => typeof item[key] === "string")) ?? null;
  const columns = usable
    .filter((key) => key !== title && key !== "id" && key !== "timezone")
    .filter((key) => items.some((item) => item[key] !== null && item[key] !== undefined && item[key] !== ""))
    .filter((key) => items.every((item) => formatField(key, item[key], zone).length <= MAX_CELL_CHARS))
    .slice(0, MAX_COLUMNS)
    .map((key) => ({
      key,
      numeric: items.every((item) => item[key] === null || item[key] === undefined || typeof item[key] === "number"),
      long: items.some((item) => formatField(key, item[key], zone).length > MAX_NUMBER_CHARS),
    }));
  return { title, columns };
}

// What a row has beyond its cells (besides ids and links), shown under it when it's picked.
const detailsOf = (item: Item, shown: Set<string>) =>
  Object.fromEntries(Object.entries(item).filter(([key, value]) => !shown.has(key) && !hidden(key, value)));

// A cell's side padding: 8px, 16px at the table's right edge; a right-aligned number needs none on its left
// (Figma's "PLAYERS" ends 16px from the right edge of its 96px cell).
const padOf = (c: Column, last: boolean) => cn(c.numeric ? "pl-0" : "pl-2", last ? "pr-4" : "pr-2");

interface DataTableProps {
  items: Item[];
  // The card's zone, for times of a row without its own.
  zone: string | null;
}

// Figma "Table" in a data card ("Teams (7)"): a #ffffff14 header row of Medium 12/16 capitals, then 44px rows on
// #ffffff0a, each over a 1px #ffffff33 rule; the title column takes what's left and numbers sit right. A row with
// more than its cells opens to show every field, and the line under the table says so. With less than the table's 520px
// of room (phones), each row is a card: the title, then the other cells under their names, two across.
export default function DataTable({ items, zone }: DataTableProps) {
  const [openRow, setOpenRow] = useState<number | null>(null);
  const { title, columns } = columnsOf(items, zone);
  const shown = new Set([...(title ? [title] : []), ...columns.map((c) => c.key)]);
  const details = items.map((item) => detailsOf(item, shown));
  const expandable = details.some((d) => Object.keys(d).length > 0);
  const cellText = (key: string, value: unknown) => formatField(key, value, zone);

  return (
    <div className="flex flex-col gap-4">
      <div className="@container overflow-x-auto">
        {/* Fixed layout: the header's widths (Figma: LEVEL 128, SPORT 112, GENDER 80, a number 72) hold, the name takes the rest. */}
        <table className="w-full min-w-[520px] table-fixed border-separate border-spacing-0 text-left @max-[520px]:block @max-[520px]:min-w-0">
          <thead className="@max-[520px]:hidden">
            <tr className="text-sm font-medium leading-4 uppercase text-[#ffffffb3]">
              <th
                scope="col"
                className="pl-4 pr-2 py-3 rounded-l-[4px] bg-[#ffffff14] shadow-[inset_0px_-1px_0px_0px_#ffffff33] font-medium"
              >
                {title ? fieldLabel(title) : "Item"}
              </th>
              {columns.map((c, i) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "py-3 bg-[#ffffff14] shadow-[inset_0px_-1px_0px_0px_#ffffff33] font-medium whitespace-nowrap",
                    c.numeric ? cn(c.long ? LONG_NUMBER_WIDTH : NUMBER_WIDTH, "text-right") : WIDTH[c.key],
                    padOf(c, i === columns.length - 1),
                    i === columns.length - 1 && "rounded-r-[4px]"
                  )}
                >
                  {fieldLabel(c.key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="@max-[520px]:block">
            {items.map((item, index) => {
              const open = openRow === index;
              const canOpen = Object.keys(details[index]).length > 0;
              const cells = (
                <>
                  <td className="max-w-0 w-full pl-4 pr-2 py-3 @max-[520px]:col-span-2 @max-[520px]:max-w-none @max-[520px]:p-0 @max-[520px]:font-medium">
                    {canOpen ? (
                      // The row's name opens its details: a clickable row, not an action button.
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenRow(open ? null : index)}
                        className="cursor-pointer block w-full truncate @max-[520px]:whitespace-normal @max-[520px]:wrap-break-word text-left after:absolute after:inset-0"
                      >
                        {title ? cellText(title, item[title]) : `Item ${index + 1}`}
                      </button>
                    ) : (
                      <span className="block truncate @max-[520px]:whitespace-normal @max-[520px]:wrap-break-word">{title ? cellText(title, item[title]) : `Item ${index + 1}`}</span>
                    )}
                  </td>
                  {columns.map((c, i) => (
                    <td
                      key={c.key}
                      className={cn(
                        "py-3 whitespace-nowrap",
                        c.numeric && "text-right tabular-nums",
                        padOf(c, i === columns.length - 1),
                        "@max-[520px]:min-w-0 @max-[520px]:flex @max-[520px]:flex-col @max-[520px]:items-start @max-[520px]:p-0 @max-[520px]:text-left @max-[520px]:whitespace-normal @max-[520px]:wrap-anywhere"
                      )}
                    >
                      <span className="@min-[520px]:hidden text-sm leading-4 text-[#ffffff99]">{fieldLabel(c.key)}</span>
                      {STATUS_FIELD_KEYS.has(c.key) && typeof item[c.key] === "string" && item[c.key] ? (
                        <StatusChip status={item[c.key] as string} />
                      ) : (
                        cellText(c.key, item[c.key])
                      )}
                    </td>
                  ))}
                </>
              );
              return (
                <Fragment key={typeof item.id === "string" ? item.id : index}>
                  <tr
                    className={cn(
                      "relative text-sm leading-5 text-white bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]",
                      "@max-[520px]:grid @max-[520px]:grid-cols-2 @max-[520px]:gap-x-3 @max-[520px]:gap-y-2 @max-[520px]:p-3 @max-[240px]:gap-x-2 @max-[240px]:px-2",
                      canOpen && "hover:bg-[#ffffff14]",
                      open && "bg-[#ffffff14]"
                    )}
                  >
                    {cells}
                  </tr>
                  {open && (
                    <tr className="@max-[520px]:block">
                      <td colSpan={columns.length + 1} className="@max-[520px]:block @max-[520px]:p-3 px-4 py-4 bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
                        <KeyValueList values={details[index]} zone={zone} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {expandable && <p className="text-sm leading-[19px] text-[#ffffff80]">Select a row to see all its details.</p>}
    </div>
  );
}
