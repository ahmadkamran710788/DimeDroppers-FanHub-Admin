"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import type { Stat } from "@/components/common/stat-card";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import ChallengeSettingsModal from "@/components/organization/engagement/challenge-settings-modal";
import { ENGAGEMENT_PAGE_SIZE } from "@/components/organization/engagement/settings-table";
import { CampaignCard, StatTiles } from "@/components/organization/engagement/tab-body";
import { useAllChallenges } from "@/components/organization/engagement/use-all-challenges";
import { cn } from "@/utils/cn";
import type { ChallengeCampaign, ChallengeStats } from "@/utils/types/engagement";

const STATUS_TABS = ["All", "Active", "Ended"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

type Category = ChallengeCampaign["category"];

// "Goal: 3 correct predictions": what the target counts, by category (and "correct" for predictions that must
// come true).
const NOUN: Record<Category, [string, string]> = {
  PREDICTION: ["prediction", "predictions"],
  DONATION: ["donation", "donations"],
  VOTING: ["vote", "votes"],
  SCAN_BOOTH: ["booth scan", "booth scans"],
  DIME_ARCADE: ["arcade game", "arcade games"],
};
function goal(c: ChallengeCampaign) {
  const [one, many] = NOUN[c.category] ?? ["action", "actions"];
  const noun = c.targetCount === 1 ? one : many;
  const what = c.criteriaType === "COUNT_SUCCESSFUL" ? `correct ${noun}` : noun;
  const suffix =
    c.criteriaType === "COUNT_PER_DAY"
      ? " in one day"
      : c.criteriaType === "STREAK_DAYS"
        ? ", days in a row"
        : c.criteriaType === "COUNT_DISTINCT_TARGET"
          ? ", each to a different team"
          : "";
  return `Goal: ${c.targetCount} ${what}${suffix}`;
}

// When it ends: its end date, else (a game-day challenge) when its window closes.
const endsAt = (c: ChallengeCampaign) => c.endDate ?? c.windowEndsAt ?? null;

// Active while it's switched on and hasn't passed its end; otherwise Ended.
const isActive = (c: ChallengeCampaign, now: number) => {
  const end = endsAt(c);
  return c.status === "ACTIVE" && (!end || new Date(end).getTime() > now);
};

// Figma 13.8's columns: the challenge takes what is left of 1072px (348px). Fans checked in and Dimes offered are
// right-aligned 32px in.
const COLUMNS = "grid grid-cols-[minmax(0,1fr)_168px_152px_192px_128px_84px] items-center @max-[1072px]:grid-cols-[minmax(0,348fr)_minmax(0,168fr)_minmax(0,152fr)_minmax(0,192fr)_minmax(0,128fr)_minmax(0,84fr)]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD_TEXT = "text-sm font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap @max-[1072px]:whitespace-normal";
const VALUE = "text-base font-semibold leading-6 text-white whitespace-nowrap @max-[1072px]:whitespace-normal";
const SMALL = "text-sm leading-[19px] text-[#ffffff99]";

const count = (n: number) => n.toLocaleString("en-US");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// The four tiles (Figma 13.8). The API counts fans checked in and Dimes paid out over all time, so those two say
// so instead of Figma's "Last 30 days".
function tiles(stats: ChallengeStats | null, dimesPaid: number | null): Stat[] {
  const v = (n: number | null | undefined) => (n == null ? "—" : count(n));
  return [
    { label: "Active challenges", value: v(stats?.active), caption: stats ? `of ${count(stats.available)} created` : "" },
    { label: "Fans checked in", value: v(stats?.participants), caption: "All time" },
    { label: "Completed", value: v(stats?.totalCompletions.last30Days), caption: "Last 30 days" },
    { label: "Dimes paid out", value: v(dimesPaid), caption: "All time" },
  ];
}

// Engagement → Challenges (Figma 13.8): four tiles, then every challenge with All / Active / Ended tabs, its
// check-ins, completions against its goal, the Dimes it pays and a row menu for its settings.
export default function ChallengesTab() {
  const { stats, challenges, loading, reload } = useAllChallenges();
  const [statusTab, setStatusTab] = useState<StatusTab>("All");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ChallengeCampaign | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Rechecked each minute, so a challenge moves to Ended when its end passes.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const active = challenges.filter((c) => isActive(c, now));
  const byTab: Record<StatusTab, ChallengeCampaign[]> = {
    All: challenges,
    Active: active,
    Ended: challenges.filter((c) => !isActive(c, now)),
  };
  const shown = byTab[statusTab];
  const pageCount = Math.max(1, Math.ceil(shown.length / ENGAGEMENT_PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = shown.slice((current - 1) * ENGAGEMENT_PAGE_SIZE, current * ENGAGEMENT_PAGE_SIZE);
  const from = shown.length === 0 ? 0 : (current - 1) * ENGAGEMENT_PAGE_SIZE + 1;
  const to = Math.min(current * ENGAGEMENT_PAGE_SIZE, shown.length);
  // From the API (the Dimes ledger, multiplier bonuses and hidden-number challenges included) when it sends it;
  // else completions × Dimes added up here, which skips challenges whose numbers are hidden.
  const dimesPaid =
    stats?.dimesPaidOut ?? (loading ? null : challenges.reduce((sum, c) => sum + (c.completedCount ?? 0) * c.baseDimeReward, 0));

  return (
    <>
      <StatTiles stats={tiles(stats, dimesPaid)} />

      <CampaignCard title="Challenges">
        <Tabs
          tabs={STATUS_TABS}
          active={statusTab}
          onChange={(t) => {
            setStatusTab(t);
            setPage(1);
          }}
          counts={loading ? undefined : { All: byTab.All.length, Active: byTab.Active.length, Ended: byTab.Ended.length }}
          size="panel"
          className="h-10 pb-0.5"
        />

        <div className="flex flex-col">
          <div className="overflow-x-auto" data-stack="wide">
            <div data-table>
              <div data-head className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
                <span className={cn(HEAD_TEXT, "pl-4 pr-2")}>Challenge</span>
                <span className={cn(HEAD_TEXT, "pl-2 pr-8 text-right")}>Fans Checked In</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Completed</span>
                <span className={cn(HEAD_TEXT, "pl-2 pr-8 text-right")}>Dimes Offered</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Status</span>
                <span className={cn(HEAD_TEXT, "pl-2 pr-4 text-right")}>Actions</span>
              </div>

              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader />
                </div>
              ) : visible.length === 0 ? (
                <p className="py-12 text-center text-sm text-white/40">
                  {statusTab === "All" ? "No challenges yet." : `No ${statusTab.toLowerCase()} challenges.`}
                </p>
              ) : (
                visible.map((c) => {
                  const end = endsAt(c);
                  const on = isActive(c, now);
                  return (
                    <div key={c.id} data-row className={cn(COLUMNS, "bg-[#ffffff0a]", RULE)}>
                      <div data-main className="min-w-0 pl-4 pr-2 py-4 flex flex-col gap-1">
                        <p className="text-base font-semibold leading-6 text-white">{c.title}</p>
                        {c.sponsorTemplate && (
                          <p className="flex items-center gap-2 text-sm leading-[19px] text-[#c9b8ff]">
                            {c.sponsorTemplate.sponsor.logoUrl && (
                              // eslint-disable-next-line @next/next/no-img-element -- the sponsor's logo (a backend link)
                              <img src={c.sponsorTemplate.sponsor.logoUrl} alt="" className="size-5 rounded-[4px] object-contain bg-white/10" />
                            )}
                            {`Sponsored by ${c.sponsorTemplate.sponsor.name}`}
                          </p>
                        )}
                        {c.description && <p className={SMALL}>{c.description}</p>}
                        {end && (
                          <p className="text-sm leading-[19px] text-[#ffffff80]">
                            {`${new Date(end).getTime() > now ? "Ends" : "Ended"} ${day(end)}`}
                          </p>
                        )}
                      </div>

                      <div data-label="Fans checked in" className="pl-2 pr-8 py-4 flex flex-col items-end text-right gap-1 @max-[800px]:items-start @max-[800px]:text-left">
                        <p className={VALUE}>{count(c.startedCount)}</p>
                        <p className={SMALL}>fans checked in</p>
                      </div>

                      <div data-label="Completed" className="min-w-0 px-2 py-4 flex flex-col gap-1">
                        {/* null while the challenge hides its numbers from fans. */}
                        <p className={VALUE}>
                          {c.completedCount == null ? "Hidden" : `${count(c.completedCount)} of ${count(c.startedCount)}`}
                        </p>
                        <p className={SMALL}>{goal(c)}</p>
                      </div>

                      <div data-label="Dimes offered" className="pl-2 pr-8 py-4 flex flex-col items-end text-right gap-1 @max-[800px]:items-start @max-[800px]:text-left">
                        <p className="flex items-center gap-1">
                          <Image src="/icons/icon-dime-20.svg" alt="Dimes" width={20} height={20} className="size-5" />
                          <span className={cn(VALUE, "text-[#ffffff99]")}>{count(c.baseDimeReward)}</span>
                        </p>
                        <p className={SMALL}>per fan who completes</p>
                      </div>

                      <div data-label="Status" className="px-2 py-4 flex items-start">
                        <StatusPill
                          label={on ? "Active" : c.sponsorTemplate && c.status === "INACTIVE" && !(end && new Date(end).getTime() <= now) ? "Off" : "Ended"}
                          color={on ? "bg-[#65c162]" : "bg-[#ffffff1f]"}
                          textClassName={on ? "text-[#0b1c2d]" : "text-[#ffffffb3]"}
                        />
                      </div>

                      <div data-menu className="pl-2 pr-4 py-4 flex justify-end">
                        <RowActionsMenu
                          ariaLabel={`Actions for ${c.title}`}
                          items={[
                            {
                              // A sponsored challenge can only be switched on or off.
                              label: c.sponsorTemplate ? "Switch on / off" : "Settings",
                              icon: <Image src="/icons/menu/edit.svg" alt="" width={18} height={18} className="size-[18px]" />,
                              onSelect: () => setEditing(c),
                            },
                          ]}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {!loading && shown.length > 0 && (
            <Pagination
              page={current}
              pageCount={pageCount}
              onChange={setPage}
              summary={`Showing ${from} to ${to} of ${count(shown.length)} challenges`}
              className="px-2"
            />
          )}
        </div>
      </CampaignCard>

      {editing && <ChallengeSettingsModal challenge={editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </>
  );
}
