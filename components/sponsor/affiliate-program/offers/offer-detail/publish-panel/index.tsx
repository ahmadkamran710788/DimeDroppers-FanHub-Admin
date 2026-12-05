"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import BillingIssueLink from "@/components/sponsor/affiliate-program/offers/billing-issue-link";
import { ACTION_OUTLINE, ACTION_PRIMARY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { Offer, OfferIssue, OfferPreflight } from "@/utils/types/affiliate-program";

interface PublishPanelProps {
  offer: Offer;
  onPublished: (offer: Offer) => void;
}

// What stops the draft from publishing (GET /preflight), the content attestation, and Publish
// (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.7–3.8). Publishing makes the draft the live version from now on.
// The parent keys it by the draft's last save, so the checklist runs again after every edit.
export default function PublishPanel({ offer, onPublished }: PublishPanelProps) {
  const preflight = useAffiliateGet<OfferPreflight>(routes.api.merchantOfferPreflight(offer.id));
  const [attest, setAttest] = useState(false);
  const [publishing, setPublishing] = useState(false);
  // Issues from a refused publish (they replace the checklist's until it runs again).
  const [refused, setRefused] = useState<OfferIssue[] | null>(null);
  const { reload } = preflight;

  async function publish() {
    setPublishing(true);
    const r = await sponsorRequest<Offer>("POST", routes.api.merchantOfferAction(offer.id, "publish"), {
      body: { attestContent: true },
    });
    setPublishing(false);
    if (r.view) {
      setAttest(false);
      toast.success(r.view.status === "PAUSED" ? "New version ready; the offer stays paused" : "Offer published");
      onPublished(r.view);
      return;
    }
    toast.error(r.message ?? "Couldn't publish, please try again.");
    if (r.status === 409 && r.errors?.length) setRefused(r.errors.map((e) => ({ code: "", ...e })));
    else reload();
  }

  const issues = refused ?? preflight.view?.issues ?? [];
  const ready = refused === null && preflight.view?.ready === true;
  return (
    <section aria-label="Publish" className={PANEL}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={PANEL_TITLE}>{offer.live ? "Publish the changes" : "Publish"}</h3>
        <Button
          label="Check again"
          onClick={() => {
            setRefused(null);
            reload();
          }}
          disabled={preflight.loading || preflight.refreshing}
          className={ACTION_OUTLINE}
        />
      </div>

      {preflight.loading ? (
        <Loader />
      ) : !preflight.view && !refused ? (
        <p className="text-[15px] text-[#f0c36a]">Couldn&apos;t check the draft: {preflight.error}</p>
      ) : issues.length === 0 ? (
        <p className="flex items-center gap-2 text-[15px] text-[#a3e3a5]">
          <CircleCheck className="size-5" /> Ready to publish.
        </p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="What to fix before publishing">
          {issues.map((issue, i) => (
            <li key={`${issue.code}-${i}`} className="flex items-start gap-2 text-[15px] text-[#ffc999]">
              <CircleAlert className="size-5 shrink-0 mt-0.5" />
              <span>
                {issue.message}
                <BillingIssueLink code={issue.code} />
              </span>
            </li>
          ))}
        </ul>
      )}

      <CheckField
        id={`offer-attest-${offer.id}`}
        checked={attest}
        onChange={setAttest}
        disabled={!ready || publishing}
        label="I own or may use this content and it follows the content rules"
      />
      <Button
        label={publishing ? "Publishing…" : "Publish"}
        onClick={publish}
        disabled={!ready || !attest || publishing}
        className={cn(ACTION_PRIMARY, "self-start")}
      />
      {offer.live && (
        <p className="text-sm text-[#a8a8a8]">
          The live version ends the moment this one is published. Receipts already bought keep the terms they were
          bought under.
        </p>
      )}
    </section>
  );
}
