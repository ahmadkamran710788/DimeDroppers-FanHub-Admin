"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import BackLink from "@/components/common/back-link";
import Button from "@/components/common/button";
import PageHeading from "@/components/common/page-heading";
import { SUB, TITLE } from "@/components/common/table-cells";
import ArtworkTile from "@/components/organization/sponsors/physical-assets/artwork-tile";
import { ArtworkChip } from "@/components/organization/sponsors/physical-assets/assets-table";
import {
  PROGRESS_STEPS,
  stepsDone,
  typeAndSize,
  type ArtworkStatus,
  type PhysicalAsset,
} from "@/components/organization/sponsors/physical-assets/data";
import { cn } from "@/utils/cn";

// The detail cards (Figma "Progress card", "Artwork card", "Details card"): 8% white, 8px corners, 24px padding and gap.
const CARD = "rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0 text-white";
// A card's title: Sofia Sans Extra Condensed ExtraBold 28/36, uppercase.
const CARD_TITLE = "font-display font-extrabold text-[28px] leading-9 uppercase";

interface AssetDetailProps {
  // A sold asset (it has a sponsor and a status).
  asset: PhysicalAsset & { sponsor: NonNullable<PhysicalAsset["sponsor"]>; status: ArtworkStatus };
  onBack: () => void;
  onRequestChanges: () => void;
  onApprove: () => void;
  onInstall: () => void;
  onRemind: () => void;
}

// The line under the steps: what happens next.
function hint(a: AssetDetailProps["asset"]) {
  switch (a.status) {
    case "awaiting":
      return "Waiting for the sponsor to upload the artwork.";
    case "review":
      return "Check the artwork, then approve it or ask the sponsor for changes.";
    case "changes":
      return "Waiting for a new upload with your changes.";
    case "approved":
      return `Do this once it’s printed and up at the venue. ${a.sponsor.name} gets notified.`;
    case "installed":
      return `Installed ${a.installed ?? ""}. Nothing else to do.`;
  }
}

// One physical asset (Figma 16.4–16.4e): where its artwork is between bought and installed, the artwork the sponsor
// uploaded with its print checks, and the next step for the organisation.
export default function AssetDetail({ asset: a, onBack, onRequestChanges, onApprove, onInstall, onRemind }: AssetDetailProps) {
  const done = stepsDone(a.status);

  let actions: ReactNode = null;
  if (a.status === "review") {
    actions = (
      <>
        <Button variant="glass" label="Request Changes" className="px-6" onClick={onRequestChanges} />
        <Button variant="cta" label="Approve Artwork" onClick={onApprove} />
      </>
    );
  } else if (a.status === "awaiting" || a.status === "changes") {
    actions = <Button variant="cta" label="Remind Sponsor To Upload" onClick={onRemind} />;
  } else if (a.status === "approved") {
    actions = <Button variant="cta" label="Mark As Installed" onClick={onInstall} />;
  }

  const details: [string, string][] = [
    ["Sponsor", a.sponsor.name],
    // A physical asset bought on its own shows its type.
    ["Package", a.pkg ?? a.type],
    ["Bought", a.bought ?? ""],
    ["Runs during", a.runsDuring ?? ""],
    ["Size & material", a.size],
    ...(a.installed ? ([["Installed", a.installed]] as [string, string][]) : []),
  ];

  return (
    <div className="flex flex-col gap-10">
      <BackLink label="Back to Physical Assets" onClick={onBack} />

      <PageHeading
        title={a.name}
        badge={<ArtworkChip status={a.status} />}
        description={[typeAndSize(a), a.sponsor.name, a.pkg].filter(Boolean).join(" · ")}
        // Figma keeps the heading block 94px tall, as on the Sponsors page.
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={actions && <div className="flex flex-wrap items-center gap-4 shrink-0">{actions}</div>}
      />

      <section aria-label="Progress" className={CARD}>
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {PROGRESS_STEPS.map((label, i) => {
            const reached = i < done;
            return (
              <li key={label} className="flex flex-col gap-2" aria-current={i === done - 1 ? "step" : undefined}>
                <span
                  aria-hidden
                  className={cn("h-2 rounded-[4px]", reached ? "bg-linear-to-r from-[#ff34bf] to-[#638bfe]" : "bg-[#ffffff14]")}
                />
                <span className={cn("text-sm leading-5", !reached && "opacity-50")}>
                  {label}
                  {!reached && <span className="sr-only"> (not yet)</span>}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm leading-5 text-white/70">{hint(a)}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_348px] gap-10 items-start">
        <section className={CARD}>
          <h3 className={CARD_TITLE}>Sponsor’s artwork</h3>
          {a.upload ? (
            <>
              <ArtworkTile sponsor={a.sponsor} size="preview" />
              <div className="flex flex-col gap-1 break-words">
                <p className={TITLE}>{a.upload.file}</p>
                <p className={SUB}>{`${a.upload.meta} · Uploaded ${a.upload.uploaded}`}</p>
              </div>
              <ul className="flex flex-col gap-2">
                {a.upload.checks.map((c) => (
                  <li key={c.text} className="flex items-center gap-2 text-sm leading-5">
                    <Image
                      src={c.ok ? "/icons/icon-check-circle-green-24.svg" : "/icons/icon-alert-circle-orange-24.svg"}
                      alt={c.ok ? "Passed:" : "Needs a look:"}
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span className="min-w-0 break-words">{c.text}</span>
                  </li>
                ))}
              </ul>
              {a.status === "changes" && a.note && (
                <div className="rounded-[8px] border border-[#ed9426] bg-[#ffffff0f] p-4 flex items-start gap-4">
                  <Image src="/icons/icon-alert-circle-orange-24.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
                  <div className="flex-1 min-w-0 flex flex-col gap-1 break-words">
                    <p className="text-base font-medium leading-6">Changes you requested</p>
                    <p className="text-sm leading-5 text-white/70">{a.note}</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[8px] border border-dashed border-[#ffffff1f] bg-[#ffffff0a] px-6 py-10 flex flex-col items-center gap-2 text-center">
              <p className="text-base font-semibold leading-6">No artwork uploaded yet</p>
              <p className="text-sm leading-5 text-white/70">{`Artwork is due ${a.due ?? ""}.`}</p>
            </div>
          )}
        </section>

        <section className={CARD}>
          <h3 className={CARD_TITLE}>Details</h3>
          <dl className="flex flex-col gap-4 text-sm leading-5">
            {details.map(([label, value]) => (
              <div key={label} className="flex items-start gap-4">
                <dt className="w-[112px] shrink-0 opacity-70">{label}</dt>
                <dd className="flex-1 min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
