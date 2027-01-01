"use client";

import Loader from "@/components/common/loader";
import { cn } from "@/utils/cn";
import { Fragment, type ReactNode } from "react";

// The row menu's column: "Actions", or no title.
const isMenu = (header: string) => header === "" || header === "Actions";

export interface Column<T> {
  header: string;
  /** Width / alignment utilities, applied to the header cell AND every body cell so they line up. */
  cls?: string;
  /** The row menu column holds buttons, not just a "⋮": it keeps its width where a stacked table's columns narrow. */
  keepWidth?: boolean;
  /** The column on top of a stacked table's cards, where it isn't the first. */
  main?: boolean;
  cell: (row: T) => ReactNode;
}

interface GenericTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getKey: (row: T, index: number) => string;
  /** Message shown when there are no rows. */
  empty: string;
  /** When true, replaces the body with a centered spinner. */
  loading?: boolean;
  /** Extra utilities for the header row (e.g. "border-b-0" when the cells draw their own rule). */
  headerClassName?: string;
  /** Extra utilities for every header cell (e.g. a different fill). */
  headerCellClassName?: string;
  /** Extra utilities for every body cell (e.g. a different fill or padding). */
  cellClassName?: string;
  /** Makes rows clickable (e.g. to open a details page). */
  onRowClick?: (row: T) => void;
  /** Content shown full-width under a row (e.g. an expanded details panel); return null to show nothing. */
  renderExpanded?: (row: T) => ReactNode;
  className?: string;
  /**
   * Where the table is too narrow for its columns, each row becomes a card: the first column on top with the row
   * menu ("Actions" or an untitled column) beside it, the other columns under it with their names. "wide": under
   * 800px of room (up to 980px the columns narrow instead of scrolling). "narrow": under 560px.
   */
  stacked?: keyof typeof STACK;
}

// Class names in full, as Tailwind only finds them that way. `after` is the line break under the first column.
const STACK = {
  wide: {
    header: "@max-[800px]:hidden",
    headerCell: "@max-[980px]:shrink @max-[980px]:min-w-0",
    row: "@max-[800px]:flex-wrap @max-[800px]:gap-y-3 @max-[800px]:px-2 @max-[800px]:py-4 @max-[800px]:bg-white/[0.04] @max-[800px]:after:content-[''] @max-[800px]:after:basis-full @max-[800px]:after:order-2 @max-[800px]:after:-mt-3",
    cell: "@max-[800px]:bg-transparent @max-[800px]:px-2 @max-[800px]:py-0",
    first: "@max-[800px]:order-1 @max-[800px]:flex-1 @max-[800px]:min-w-0",
    menuWidth: "@max-[980px]:w-[84px]",
    actions: "@max-[800px]:order-1 @max-[800px]:w-auto",
    field: "@max-[980px]:shrink @max-[980px]:min-w-0 @max-[800px]:order-3 @max-[800px]:w-1/2 @min-[480px]:@max-[800px]:w-1/3 @min-[600px]:@max-[800px]:w-auto @min-[600px]:@max-[800px]:flex-1 @max-[800px]:flex-col @max-[800px]:items-start @max-[800px]:justify-start @max-[800px]:gap-1",
    label: "@min-[800px]:hidden",
    text: "@max-[800px]:whitespace-normal @max-[800px]:break-words @max-[800px]:max-w-full",
  },
  narrow: {
    header: "@max-[560px]:hidden",
    headerCell: "",
    row: "@max-[560px]:flex-wrap @max-[560px]:gap-y-3 @max-[560px]:px-2 @max-[560px]:py-4 @max-[560px]:bg-white/[0.04] @max-[560px]:after:content-[''] @max-[560px]:after:basis-full @max-[560px]:after:order-2 @max-[560px]:after:-mt-3",
    cell: "@max-[560px]:bg-transparent @max-[560px]:px-2 @max-[560px]:py-0",
    first: "@max-[560px]:order-1 @max-[560px]:flex-1 @max-[560px]:min-w-0",
    menuWidth: "",
    actions: "@max-[560px]:order-1 @max-[560px]:w-auto",
    field: "@max-[560px]:order-3 @max-[560px]:w-1/2 @max-[560px]:flex-col @max-[560px]:items-start @max-[560px]:justify-start @max-[560px]:gap-1",
    label: "@min-[560px]:hidden",
    text: "@max-[560px]:whitespace-normal @max-[560px]:break-words @max-[560px]:max-w-full",
  },
};

/**
 * Dark, flexbox-based data table. Column widths are declared once on each `Column`
 * and shared by the header and body cells, so the two can't drift apart.
 */
export default function GenericTable<T>({
  columns,
  rows,
  getKey,
  empty,
  loading = false,
  headerClassName,
  headerCellClassName,
  cellClassName,
  onRowClick,
  renderExpanded,
  className,
  stacked,
}: GenericTableProps<T>) {
  const stack = stacked && STACK[stacked];
  const mainIndex = Math.max(0, columns.findIndex((c) => c.main));
  return (
    <div className={cn("overflow-x-auto", stack && "@container", className)}>
      {/* Header */}
      <div className={cn("flex items-center border-b border-white/20", headerClassName, stack?.header)}>
        {columns.map((col, index) => (
          <div
            key={col.header}
            className={cn("h-10 px-2 bg-white/[0.08] flex items-center gap-1", headerCellClassName, col.cls, isMenu(col.header) ? !col.keepWidth && stack?.menuWidth : index !== mainIndex && stack?.headerCell)}
          >
            {/* Figma "Caption Button": Inter Medium 14/16 (12px before the Dec 2026 update). */}
            <span className="text-white text-sm font-medium uppercase leading-4">
              {col.header}
            </span>
          </div>
        ))}
      </div>

      {/* Body */}
      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <div className="flex justify-center items-center py-12 text-white/40 text-sm">
          {empty}
        </div>
      ) : (
        rows.map((row, index) => (
          <Fragment key={getKey(row, index)}>
            <div
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn("flex items-stretch border-b border-white/20", onRowClick && "cursor-pointer hover:bg-white/[0.04]", stack?.row)}
            >
              {columns.map((col, index) => {
                const content = col.cell(row);
                return (
                  <div
                    key={col.header}
                    className={cn(
                      "px-2 py-4 bg-white/[0.04] flex items-center overflow-hidden text-white text-xs leading-[19px]",
                      cellClassName,
                      col.cls,
                      stack?.cell,
                      index === mainIndex ? stack?.first : isMenu(col.header) ? cn(!col.keepWidth && stack?.menuWidth, stack?.actions) : stack?.field
                    )}
                  >
                    {stack && index !== mainIndex && !isMenu(col.header) && (
                      <span className={cn("text-xs leading-4 text-white/60", stack.label)}>{col.header}</span>
                    )}
                    {typeof content === "string" || typeof content === "number" ? (
                      <span className={cn("truncate", stack?.text)}>{content}</span>
                    ) : (
                      content
                    )}
                  </div>
                );
              })}
            </div>
            {renderExpanded?.(row)}
          </Fragment>
        ))
      )}
    </div>
  );
}
