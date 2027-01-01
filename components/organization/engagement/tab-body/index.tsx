import type { ReactNode } from "react";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { cn } from "@/utils/cn";

// Figma's row of 165px "Stat tile"s, 24px apart: five on most tabs, four on Challenges.
export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <StatGrid className={cn("grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6", stats.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-5")}>
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} tall singleLineWide />
      ))}
    </StatGrid>
  );
}

// Figma's "Campaign table" card: a 28/36 title over the tab's table, 24px apart.
export function CampaignCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff0f]">
      <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">{title}</h3>
      {children}
    </div>
  );
}

// Stat tiles above a titled card — the layout every engagement tab shares.
export default function TabBody({ stats, title, children }: { stats: Stat[]; title: string; children: ReactNode }) {
  return (
    <>
      <StatTiles stats={stats} />
      <CampaignCard title={title}>{children}</CampaignCard>
    </>
  );
}
