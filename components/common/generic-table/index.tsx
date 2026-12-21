"use client";

import Loader from "@/components/common/loader";
import { cn } from "@/utils/cn";
import { Fragment, type ReactNode } from "react";

export interface Column<T> {
  header: string;
  /** Width / alignment utilities, applied to the header cell AND every body cell so they line up. */
  cls?: string;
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
}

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
}: GenericTableProps<T>) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      {/* Header */}
      <div className={cn("flex items-center border-b border-white/20", headerClassName)}>
        {columns.map((col) => (
          <div
            key={col.header}
            className={cn("h-10 px-2 bg-white/[0.08] flex items-center gap-1", headerCellClassName, col.cls)}
          >
            <span className="text-white text-xs font-semibold uppercase leading-4">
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
              className={cn("flex items-stretch border-b border-white/20", onRowClick && "cursor-pointer hover:bg-white/[0.04]")}
            >
              {columns.map((col) => {
                const content = col.cell(row);
                return (
                  <div
                    key={col.header}
                    className={cn(
                      "px-2 py-4 bg-white/[0.04] flex items-center overflow-hidden text-white text-xs leading-[19px]",
                      cellClassName,
                      col.cls
                    )}
                  >
                    {typeof content === "string" || typeof content === "number" ? (
                      <span className="truncate">{content}</span>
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
