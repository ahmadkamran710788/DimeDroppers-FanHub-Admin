import StatusPill from "@/components/common/status-pill";
import { BODY, RULE, SUB } from "@/components/common/table-cells";
import { CAMPAIGN_STATUS_CHIP, campaignStatusLabel } from "@/components/organization/fundraising/campaign-status";
import { cn } from "@/utils/cn";
import { formatMoney, plural } from "@/utils/helper";
import type { Campaign } from "@/utils/types/campaign";

// The pieces the Fundraising tables share (Figma 1375:13252, 1379:10202): the status chip, the gradient progress bar
// and the money / date cells. The rule, header cell and text styles are the common table cells (re-exported here).
export { BODY, HeadCell, RULE, SUB } from "@/components/common/table-cells";

// Figma's 24px status chip (Active green, Ended grey) with its faint bottom edge.
export function CampaignStatusChip({ campaign }: { campaign: Campaign }) {
  const label = campaignStatusLabel(campaign);
  const chip = CAMPAIGN_STATUS_CHIP[label];
  return <StatusPill label={label} color={cn(chip.fill, RULE)} textClassName={chip.text} />;
}

// Inactive / Active chip of a team's fundraising (the Teams tab): the same chips as a campaign's.
export function FundraisingChip({ active }: { active: boolean }) {
  const chip = CAMPAIGN_STATUS_CHIP[active ? "Active" : "Ended"];
  return <StatusPill label={active ? "Active" : "Inactive"} color={cn(chip.fill, RULE)} textClassName={chip.text} />;
}

// The 8px progress bar: a 8% track and the pink-to-blue fill, never thinner than a dot once something is raised.
export function ProgressBar({ percent, className }: { percent: number; className?: string }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <span
      role="progressbar"
      aria-valuenow={Math.round(p)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("relative h-2 shrink-0 overflow-hidden rounded-[4px] bg-[#ffffff14]", RULE, className)}
    >
      {p > 0 && (
        <span
          className="absolute inset-y-0 left-0 min-w-2 rounded-[4px] bg-linear-to-r from-[#ff34bf] to-[#638bfe]"
          style={{ width: `${p}%` }}
        />
      )}
    </span>
  );
}

// The bar and its percentage, right-aligned in the Progress column.
export function ProgressCell({ campaign, barClassName }: { campaign: Campaign; barClassName: string }) {
  return (
    <div className="flex items-center justify-end gap-2 @max-[800px]:justify-start">
      <ProgressBar percent={campaign.progressPercent} className={barClassName} />
      <span className={cn(BODY, "whitespace-nowrap text-right")}>{`${campaign.progressPercent}%`}</span>
    </div>
  );
}

// "$210" over "3 donations", right-aligned.
export function RaisedCell({ campaign }: { campaign: Campaign }) {
  return (
    <div className="min-w-0 flex flex-col items-end gap-1 text-right @max-[800px]:items-start @max-[800px]:text-left">
      <span className={BODY}>{formatMoney(campaign.currentAmount)}</span>
      <span className={SUB}>{plural(campaign.donationCount, "donation")}</span>
    </div>
  );
}

// A picked end date is saved as the end of that day in UTC ("2026-11-10T23:59:59Z"): it shows as picked, as the form
// reads it (in the viewer's zone it would turn into the next day east of UTC). A game-day drive ends at a real time,
// shown in the viewer's zone.
const PICKED_DAY = /T23:59:59(\.0+)?Z$/;
export const formatEndDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(PICKED_DAY.test(iso) && { timeZone: "UTC" }),
  });

// "Jan 31, 2027" over "40 days left" while the campaign is running.
export function EndDateCell({ campaign }: { campaign: Campaign }) {
  return (
    <div className="min-w-0 flex flex-col gap-1">
      <span className={cn(BODY, "whitespace-nowrap")}>{formatEndDate(campaign.endDate)}</span>
      {!campaign.isEnded && campaign.status !== "DRAFT" && (
        <span className={SUB}>{`${plural(campaign.daysLeft, "day")} left`}</span>
      )}
    </div>
  );
}

// The campaign's name (Medium 16/24) over its description (Captions, 14/19 at 70%).
export function CampaignNameCell({ campaign }: { campaign: Campaign }) {
  return (
    <div className="min-w-0 flex flex-col gap-1 text-white">
      <span className="text-base font-medium leading-6">{campaign.title}</span>
      {campaign.description && <span className={SUB}>{campaign.description}</span>}
    </div>
  );
}
