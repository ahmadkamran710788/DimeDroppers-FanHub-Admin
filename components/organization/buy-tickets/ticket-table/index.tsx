import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface TicketTableColumn {
  header: string;
  // Width utility of a number column, e.g. "w-[128px]". The first column takes the rest.
  width?: string;
}

export interface TicketTableRow {
  key: string;
  cells: ReactNode[];
}

interface TicketTableProps {
  columns: TicketTableColumn[];
  rows: TicketTableRow[];
  // The 48px "Total" row under the rows (Tickets sold), in Regular 14/20 like the rows; null for an empty cell.
  footer?: ReactNode[];
  // The narrowest the table gets; with less room its rows become cards ("narrow" under 560px, "wide" under 800px).
  minWidth?: string;
  stack?: "wide" | "narrow";
}

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

// A cell: 16px in from each side; every column after the first is a right-aligned number.
const cell = (i: number, width?: string) => cn("px-4 min-w-0 flex", i === 0 ? "flex-1" : cn("shrink-0 justify-end", width));

// What a cell is where the rows become cards (globals.css): the first on top, the others named by their column.
const mark = (columns: TicketTableColumn[], i: number) => (i === 0 ? { "data-main": true } : { "data-label": columns[i]?.header });

// Figma's small ticket tables: "Tickets sold" under an opened game (10.1) and an edited campaign's tickets (10.4).
// A 32px header (Medium 14/16 at 70%), 14/20 rows 12px top and bottom on a 4% fill.
export default function TicketTable({ columns, rows, footer, minWidth = "min-w-[480px]", stack = "narrow" }: TicketTableProps) {
  return (
    <div className="w-full overflow-x-auto" data-stack={stack}>
      <div className={cn("flex flex-col", minWidth)} data-table>
        <div data-head className={cn("flex items-center py-2 bg-[#ffffff14]", RULE)}>
          {columns.map((c, i) => (
            <div key={c.header} className={cell(i, c.width)}>
              <span className="text-sm font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap">{c.header}</span>
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} data-row className={cn("flex items-center py-3 bg-[#ffffff0a] text-sm leading-5 text-white", RULE)}>
            {row.cells.map((content, i) => (
              <div key={columns[i]?.header ?? i} {...mark(columns, i)} className={cn(cell(i, columns[i]?.width), "whitespace-nowrap")}>
                {i === 0 ? <span className="truncate">{content}</span> : content}
              </div>
            ))}
          </div>
        ))}
        {footer && (
          // Figma's Total row is 48px: its empty Price cell holds a 24px line.
          <div data-row className={cn("flex items-center min-h-12 py-3 bg-[#ffffff0a] text-sm leading-5 text-white", RULE)}>
            {footer.map((content, i) => (
              <div
                key={columns[i]?.header ?? i}
                {...(content === null ? { "data-blank": true } : mark(columns, i))}
                className={cn(cell(i, columns[i]?.width), "whitespace-nowrap")}
              >
                {content}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
