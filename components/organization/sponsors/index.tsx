"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import PageHeading from "@/components/common/page-heading";
import Tabs from "@/components/common/tabs";
import PackagesPreview from "@/components/organization/sponsors/packages-preview";
import PhysicalAssets from "@/components/organization/sponsors/physical-assets";
import SponsorshipsList from "@/components/organization/sponsors/sponsorships-list";
import { routes } from "@/utils/routes";

const TABS = ["Sponsorships", "What Sponsors Can Buy", "Physical Assets"] as const;
type Tab = (typeof TABS)[number];

// Sponsors (Figma 16.1–16.4): who sponsors the organization (Sponsorships), what sponsors can buy, and the physical
// assets with the artwork sponsors uploaded for them, one tab each. All stay mounted, so switching tabs keeps an open
// package form, the table's page, filter and search, and what was done on the physical assets. A physical asset's
// detail page (16.4) takes the place of the heading and tabs.
export default function SponsorsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Sponsorships");
  const [assetId, setAssetId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-10">
      {assetId === null && (
        <>
          <PageHeading
            title="Sponsors"
            description="Who sponsors you, and the packages they can buy."
            // Figma keeps the heading block 94px tall, with the 92px of text and the buttons centred in it.
            className="lg:min-h-[94px]"
            descriptionClassName="max-w-none"
            actions={
              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <Button
                  variant="glass"
                  label="Add Add-On"
                  className="px-6"
                  onClick={() => router.push(routes.ui.sponsorAddOns)}
                />
                <Button variant="cta" label="Add Sponsor" onClick={() => router.push(routes.ui.addSponsor)} />
              </div>
            }
          />

          <Tabs tabs={TABS} active={tab} onChange={setTab} size="panel" />
        </>
      )}

      <div role="tabpanel" hidden={tab !== "Sponsorships"}>
        <SponsorshipsList />
      </div>
      <div role="tabpanel" hidden={tab !== "What Sponsors Can Buy"}>
        <PackagesPreview />
      </div>
      <div role="tabpanel" hidden={tab !== "Physical Assets"}>
        <PhysicalAssets openId={assetId} onOpenChange={setAssetId} />
      </div>
    </div>
  );
}
