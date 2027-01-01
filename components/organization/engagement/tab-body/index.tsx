import type { ReactNode } from "react";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { cn } from "@/utils/cn";

// Figma's row of 165px "Stat tile"s, 24px apart: five on most tabs, four on Challenges.
export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <StatGrid className={cn("grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6", stats.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-5")}>
      {stats.map((stat) => (
        // Figma 13.x captions: Inter Regular 14/19.
        <StatCard key={stat.label} {...stat} tall singleLineWide captionClassName="text-sm leading-[19px]" />
      ))}
    </StatGrid>
  );
}

// The line under the Overview's and Quests' titles (Figma 13.1 / 13.6).
export const VIEW_ONLY = "Set by Dime Droppers. View only: contact us if you need a change.";

// Figma's "Campaign table" card: a 28/36 title (with an optional 14/20 line 4px under it at 70%) over the tab's
// table, 24px apart.
export function CampaignCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff0f] backdrop-blur-[24px]">
      <div className="flex flex-col gap-1">
        <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">{title}</h3>
        {description && <p className="text-sm leading-5 text-white opacity-70">{description}</p>}
      </div>
      {children}
    </div>
  );
}

// Stat tiles above a titled card — the layout every engagement tab shares.
export default function TabBody({
  stats,
  title,
  description,
  children,
}: {
  stats: Stat[];
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <>
      <StatTiles stats={stats} />
      <CampaignCard title={title} description={description}>
        {children}
      </CampaignCard>
    </>
  );
}
