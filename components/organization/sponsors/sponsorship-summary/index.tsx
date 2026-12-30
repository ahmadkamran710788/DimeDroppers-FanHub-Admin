import type { ReactNode } from "react";
import Button from "@/components/common/button";
import SponsorLogo from "@/components/organization/sponsors/sponsor-logo";
import { formatCents } from "@/components/sponsor/sponsor-api";

export interface BreakdownRow {
  label: string;
  count: number;
}

export interface TopSponsor {
  id: string;
  name: string;
  logoUrl: string | null;
  cents: number;
}

interface SponsorshipSummaryProps {
  activeCount: number;
  breakdown: BreakdownRow[];
  topSponsors: TopSponsor[];
  onViewAll: () => void;
}

// A card under the Sponsorships table: the 28/36 capitals title (with an optional note on its right) and its rows,
// 24px apart (Figma 1492:13866, 1492:13894).
function SummaryCard({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0 text-white">
      <div className="flex items-center gap-4">
        <h3 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase break-words">{title}</h3>
        {note && <span className="shrink-0 text-sm leading-5 opacity-70 whitespace-nowrap">{note}</span>}
      </div>
      {children}
    </section>
  );
}

const EMPTY = "text-sm leading-5 opacity-70";

// "Sponsorship breakdown" (active ones per package, each bar its share of them) and "Top sponsors by value" (the
// three with the most active value, and View All), side by side 40px apart; empty, Figma 16.1b's lines.
export default function SponsorshipSummary({ activeCount, breakdown, topSponsors, onViewAll }: SponsorshipSummaryProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <SummaryCard title="Sponsorship breakdown" note={`${activeCount} active`}>
        {breakdown.length === 0 ? (
          <p className={EMPTY}>No active sponsorships yet.</p>
        ) : (
          breakdown.map((row) => (
            <div key={row.label} className="flex flex-col gap-2">
              <div className="flex items-start gap-2 text-base font-medium leading-6 break-words">
                <p className="flex-1 min-w-0">{row.label}</p>
                <p className="shrink-0">{row.count}</p>
              </div>
              <div className="relative h-2 rounded-[4px] bg-[#ffffff14] overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-[4px] bg-linear-to-r from-[#ff34bf] to-[#638bfe]"
                  style={{ width: `${(row.count / Math.max(activeCount, 1)) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </SummaryCard>

      <SummaryCard title="Top sponsors by value">
        {topSponsors.length === 0 ? (
          <p className={EMPTY}>No sponsors yet.</p>
        ) : (
          <>
            {topSponsors.map((s) => (
              <div key={s.id} className="flex items-center gap-4 max-sm:flex-wrap max-sm:justify-end max-sm:gap-y-1">
                <div className="max-sm:basis-full flex-1 min-w-0 flex items-center gap-2">
                  <SponsorLogo name={s.name} src={s.logoUrl} />
                  <p className="flex-1 min-w-0 text-base font-medium leading-6 break-words">{s.name}</p>
                </div>
                <p className="shrink-0 text-base font-semibold leading-6 whitespace-nowrap">{formatCents(s.cents)}</p>
              </div>
            ))}
            <Button variant="glass" label="View All" fullWidth className="px-6" onClick={onViewAll} />
          </>
        )}
      </SummaryCard>
    </div>
  );
}
