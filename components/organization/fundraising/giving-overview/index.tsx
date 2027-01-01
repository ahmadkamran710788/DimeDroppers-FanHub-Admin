import { ProgressBar } from "@/components/organization/fundraising/campaign-cells";
import TeamCrest from "@/components/organization/teams/team-crest";
import { formatMoney, plural } from "@/utils/helper";
import type { TeamDonations } from "@/utils/types/campaign";

// "99.9%", one decimal.
const percentOf = (amount: number, total: number) => `${(Math.round((amount / total) * 1000) / 10).toFixed(1)}%`;

interface GivingOverviewProps {
  teams: TeamDonations[];
  loading: boolean;
}

// Figma 1401:10496 "Giving overview": the total and how many teams raised it, then each team that raised something,
// biggest first: its crest and name, a bar of its share and the amount with that share under it.
export default function GivingOverview({ teams, loading }: GivingOverviewProps) {
  const raised = teams.filter((t) => t.totalRaised > 0).sort((a, b) => b.totalRaised - a.totalRaised);
  const total = raised.reduce((sum, t) => sum + t.totalRaised, 0);
  return (
    <section className="rounded-[8px] bg-[#ffffff0f] p-6 flex flex-col gap-6 isolate">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <h3 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase text-white">Giving Overview</h3>
        <p className="text-sm leading-5 text-[#ffffffb3] sm:whitespace-nowrap">
          {loading ? "—" : `${formatMoney(total)} raised across ${plural(raised.length, "team")}`}
        </p>
      </div>
      {loading ? null : raised.length === 0 ? (
        <p className="text-sm leading-5 text-white/40">No donations yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {raised.map((t) => (
            // On phones the bar goes on a line of its own.
            <div key={t.team.id} className="flex items-center gap-4 max-sm:flex-wrap max-sm:gap-x-3 max-sm:gap-y-2">
              <TeamCrest logoUrl={t.team.logoUrl} />
              <p className="max-sm:flex-1 max-sm:min-w-0 sm:w-[296px] sm:shrink-0 text-base font-semibold leading-6 text-white sm:truncate">{t.team.name}</p>
              <ProgressBar percent={(t.totalRaised / total) * 100} className="flex-1 min-w-0 shadow-none max-sm:order-1 max-sm:basis-full" />
              <div className="sm:w-[120px] shrink-0 flex flex-col items-end gap-1 whitespace-nowrap">
                <span className="text-base font-semibold leading-6 text-white">{formatMoney(t.totalRaised)}</span>
                {/* Figma "Captions": Inter Regular 14/19 at 60%. */}
                <span className="text-sm leading-[19px] text-[#ffffff99]">{percentOf(t.totalRaised, total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
