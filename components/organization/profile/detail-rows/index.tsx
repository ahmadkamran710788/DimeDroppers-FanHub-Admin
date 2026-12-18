import type { ReactNode } from "react";

interface DetailRowsProps {
  rows: { label: string; value: ReactNode }[];
}

// Label / value pairs inside a ProfileSection (redesign "Row · …"): a 200px muted label, then the value.
// On phones the label sits above its value. Empty values show as "—".
export default function DetailRows({ rows }: DetailRowsProps) {
  return (
    <dl className="flex flex-col gap-4">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4">
          <dt className="shrink-0 text-sm leading-5 text-white/60 sm:w-[200px]">{label}</dt>
          <dd className="min-w-0 flex-1 text-base leading-6 text-white break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
