import type { Stat } from "@/components/common/stat-card";
import { formatMoney } from "@/utils/helper";
import type { CommandCenterOverview } from "@/utils/types/command-center";

const n = (v: number) => v.toLocaleString("en-US");

export type CommandStat = Stat & { captionClassName?: string };

// The five stat tiles from the overview, in the design's order; "—" values while it loads or when it failed.
// Teams: how many sports the teams play ("— sports" for a tournament, which has none, or before the API sends it).
export function commandStats(overview: CommandCenterOverview | null): CommandStat[] {
  const c = overview?.cards;
  const gained = c?.followers.addedLast30Days ?? 0;
  return [
    { label: "Teams", value: c ? n(c.teams.total) : "—", caption: `${c?.teams.sports != null ? n(c.teams.sports) : "—"} ${c?.teams.sports === 1 ? "sport" : "sports"}` },
    { label: "Games", value: c ? n(c.games.total) : "—", caption: c ? `${n(c.games.today)} today` : "— today" },
    {
      label: "Followers",
      value: c ? n(c.followers.total) : "—",
      caption: c ? `+${n(gained)} in the last 30 days` : "— in the last 30 days",
      // A gain shows green, as in the design.
      ...(gained > 0 && { captionClassName: "text-success" }),
    },
    {
      label: "Live Viewers",
      value: c ? n(c.liveViewers.now) : "—",
      caption: c ? `${n(c.liveViewers.liveGames)} ${c.liveViewers.liveGames === 1 ? "game" : "games"} live` : "— games live",
    },
    { label: "Tickets Sold", value: c ? n(c.tickets.sold) : "—", caption: c ? `${formatMoney(c.tickets.grossUsd)} gross` : "— gross" },
  ];
}
