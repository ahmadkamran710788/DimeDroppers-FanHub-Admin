"use client";

import PageHeading from "@/components/common/page-heading";
import { SCOREKEEPER_REQUESTS, VIDEOGRAPHER_REQUESTS } from "@/components/organization/requests/config";
import GameRequests from "@/components/organization/requests/game-requests";

// Configs hold endpoint functions, so pages pass the role and the client side resolves it.
const ROLES = { scorekeeper: SCOREKEEPER_REQUESTS, videographer: VIDEOGRAPHER_REQUESTS } as const;

// One role's per-game request queue (Scorekeeper Requests / Videographer Requests, Figma 4.1 and 5.1).
export default function RoleRequestsPage({ role }: { role: keyof typeof ROLES }) {
  const config = ROLES[role];
  return (
    <div className="flex flex-col gap-6 lg:gap-10">
      {/* Figma keeps the heading block 94px tall, with the 92px of text centred in it. */}
      <PageHeading title={config.title} description={config.description} className="min-h-[94px]" descriptionClassName="max-w-none" />
      <GameRequests config={config} />
    </div>
  );
}
