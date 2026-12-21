"use client";

import Image from "next/image";
import { SAMPLE_CAMPAIGN_TYPES, type CampaignTypeId } from "@/components/organization/engagement/data";
import { overviewStats, saveType, TYPE_ID, typeRow } from "@/components/organization/engagement/engagement-rows";
import SettingsTable from "@/components/organization/engagement/settings-table";
import TabBody from "@/components/organization/engagement/tab-body";
import { useEngagementOverview } from "@/components/organization/engagement/use-engagement-overview";

// Figma 13.1's 24px icon for each campaign type.
const CAMPAIGN_ICON: Record<CampaignTypeId, string> = {
  predictions: "/icons/icon-dice-five-24.svg",
  voting: "/icons/icon-comment-alt-verify-24.svg",
  challenges: "/icons/icon-list-check-24.svg",
  quests: "/icons/icon-trophy-24.svg",
  arcade: "/icons/icon-joystick-24.svg",
};

// Overview: the five tiles and the Campaign Types rows. Predictions, Voting and Challenges save
// to the API; Quests and Arcade are still sample rows (no endpoint yet).
export default function OverviewTab() {
  const { overview, loading } = useEngagementOverview();
  const apiRows = overview?.types.map(typeRow) ?? [];
  const sampleIds = new Set(SAMPLE_CAMPAIGN_TYPES.map((t) => t.id as string));

  return (
    <TabBody stats={overviewStats(overview)} title="Campaign Types">
      <SettingsTable
        // Re-seed the table once the rows arrive.
        key={loading ? "loading" : "overview"}
        rows={loading ? [] : [...apiRows, ...SAMPLE_CAMPAIGN_TYPES]}
        loading={loading}
        icon={(row) => (
          <Image
            src={CAMPAIGN_ICON[TYPE_ID[row.id as keyof typeof TYPE_ID] ?? (row.id as CampaignTypeId)]}
            alt=""
            width={24}
            height={24}
            className="size-6"
          />
        )}
        onSave={(row, patch) => (sampleIds.has(row.id) ? Promise.resolve(true) : saveType(row, patch))}
      />
    </TabBody>
  );
}
