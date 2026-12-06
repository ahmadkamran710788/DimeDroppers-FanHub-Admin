"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import Loader from "@/components/common/loader";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { useOfferOptions } from "@/components/sponsor/affiliate-program/offers/use-offer-options";
import OfferForm from "@/components/sponsor/affiliate-program/offers/offer-form";
import PublishPanel from "@/components/sponsor/affiliate-program/offers/offer-detail/publish-panel";
import VersionCard from "@/components/sponsor/affiliate-program/offers/offer-detail/version-card";
import BillingIssueLink from "@/components/sponsor/affiliate-program/offers/billing-issue-link";
import QrCodes from "@/components/sponsor/affiliate-program/offers/qr-codes";
import QrStorePicker, { storeKey } from "@/components/sponsor/affiliate-program/offers/qr-codes/store-picker";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { OFFER_TONE } from "@/components/sponsor/affiliate-program/data";
import { ACTION_DANGER, ACTION_OUTLINE, ACTION_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import type { Offer, OfferIssue } from "@/utils/types/affiliate-program";

interface OfferDetailProps {
  offerId: string;
}

type Action = "pause" | "resume" | "archive";

// One offer: its live version and its draft side by side, the publish checklist, and the actions its status
// allows (FANHUB_MERCHANT_OFFERS_FRONTEND.md §2). Every action answers the whole offer, which replaces the screen.
export default function OfferDetail({ offerId }: OfferDetailProps) {
  const router = useRouter();
  const { readOnly } = useAffiliateProgram();
  const offer = useAffiliateGet<Offer>(routes.api.merchantOffer(offerId));
  const options = useOfferOptions();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<"discard" | "archive" | null>(null);
  const [blocked, setBlocked] = useState<OfferIssue[] | null>(null);
  // The store whose QR code is shown (QrStorePicker's key); the first store until one is picked.
  const [qrStore, setQrStore] = useState<string | null>(null);
  const replace = (next: Offer) => offer.setView(() => next);

  async function act(action: Action) {
    setBusy(action);
    setBlocked(null);
    const r = await sponsorRequest<Offer>("POST", routes.api.merchantOfferAction(offerId, action));
    setBusy(null);
    if (r.view) {
      replace(r.view);
      toast.success(action === "pause" ? "Offer paused" : action === "resume" ? "Offer resumed" : "Offer archived");
      return true;
    }
    toast.error(r.message ?? "Couldn't save, please try again.");
    if (action === "resume" && r.errors?.length) setBlocked(r.errors.map((e) => ({ code: "", ...e })));
    else if (r.status === 409) offer.reload();
    return false;
  }

  async function startDraft() {
    setBusy("draft");
    const r = await sponsorRequest<Offer>("POST", routes.api.merchantOfferDraft(offerId));
    setBusy(null);
    if (r.view) {
      replace(r.view);
      setEditing(true);
      return;
    }
    toast.error(r.message ?? "Couldn't start a draft, please try again.");
    if (r.status === 409) offer.reload();
  }

  async function discard() {
    const neverPublished = !offer.view?.live;
    const r = await sponsorRequest<Offer>("DELETE", routes.api.merchantOfferDraft(offerId));
    if (r.status >= 300 || r.status === 0) {
      toast.error(r.message ?? "Couldn't discard the draft, please try again.");
      if (r.status === 409) offer.reload();
      return false;
    }
    if (neverPublished || !r.view) {
      toast.success("Offer deleted");
      router.push(routes.ui.sponsor.affiliateOffers);
    } else {
      toast.success("Draft discarded");
      replace(r.view);
    }
    return true;
  }

  if (offer.loading || options.loading) return <Loader />;
  const view = offer.view;
  if (!view)
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <LoadProblem message={`Couldn't load the offer: ${offer.error}`} onRetry={offer.reload} />
      </div>
    );

  const { live, draft, status } = view;
  const title = (draft ?? live)?.title ?? "Offer";
  const archived = status === "ARCHIVED";
  const canWrite = !readOnly && !archived;
  const storeKeys = live?.locations.map(storeKey) ?? [];
  const shownStore = qrStore && storeKeys.includes(qrStore) ? qrStore : storeKeys[0];

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display font-black uppercase text-[26px] lg:text-[34px] leading-tight">{title}</h3>
        <StatusBadge label={view.statusLabel} tone={OFFER_TONE[status]} className="text-sm" />
        {view.kind === "SPECIAL" && <StatusBadge label="Special" tone="violet" className="text-sm" />}
        {live && draft && <StatusBadge label="Unpublished changes" tone="amber" className="text-sm" />}
      </div>

      {canWrite && !editing && (
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <>
              <Button label="Edit draft" onClick={() => setEditing(true)} className={ACTION_PRIMARY} />
              <Button
                label={live ? "Discard changes" : "Delete offer"}
                onClick={() => setConfirming("discard")}
                className={ACTION_DANGER}
              />
            </>
          ) : (
            live && (
              <Button
                label={busy === "draft" ? "Starting…" : status === "EXPIRED" ? "Edit and run again" : "Edit"}
                onClick={startDraft}
                disabled={busy !== null}
                className={ACTION_PRIMARY}
              />
            )
          )}
          {status === "PUBLISHED" && (
            <Button
              label={busy === "pause" ? "Pausing…" : "Pause"}
              onClick={() => act("pause")}
              disabled={busy !== null}
              className={ACTION_OUTLINE}
            />
          )}
          {status === "PAUSED" && (
            <Button
              label={busy === "resume" ? "Resuming…" : "Resume"}
              onClick={() => act("resume")}
              disabled={busy !== null}
              className={ACTION_OUTLINE}
            />
          )}
          {live && (
            <Button
              label="Archive"
              onClick={() => setConfirming("archive")}
              disabled={busy !== null}
              className={ACTION_DANGER}
            />
          )}
        </div>
      )}

      {blocked && (
        <div role="alert" className="rounded-[12px] border border-[#5a3a12] bg-[#2a1d0c] px-4 py-3 flex flex-col gap-2">
          <p className="font-semibold text-[#ffc999]">The offer can&apos;t be resumed yet:</p>
          <ul className="flex flex-col gap-1">
            {blocked.map((issue, i) => (
              <li key={i} className="flex items-start gap-2 text-[15px] text-[#ffd9b3]">
                <CircleAlert className="size-4 shrink-0 mt-1" />
                <span>
                  {issue.message}
                  <BillingIssueLink code={issue.code} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {editing && draft && options.view ? (
        <OfferForm
          options={options.view}
          offerId={offerId}
          draft={draft}
          onSaved={(next) => {
            replace(next);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          {draft && canWrite && <PublishPanel key={draft.updatedAt} offer={view} onPublished={replace} />}
          <div className="grid gap-5 lg:grid-cols-2">
            {live && (
              <VersionCard
                version={live}
                picker={
                  storeKeys.length > 1 &&
                  shownStore && (
                    <QrStorePicker
                      offerId={offerId}
                      locations={live.locations}
                      value={shownStore}
                      onChange={setQrStore}
                    />
                  )
                }
              />
            )}
            {/* The QR codes sit beside the live version; with a draft that column compares the two versions,
                so the codes move below. */}
            {draft ? (
              <VersionCard version={draft} heading={live ? "Unpublished changes" : "Draft"} highlight />
            ) : (
              live && <QrCodes offer={view} store={shownStore} fill className="min-w-0" />
            )}
          </div>
          {live && draft && <QrCodes offer={view} store={shownStore} />}
        </>
      )}

      <ConfirmModal
        isOpen={confirming === "discard"}
        onClose={() => setConfirming(null)}
        title={live ? "Discard changes" : "Delete offer"}
        message={
          live
            ? "Discard the unpublished changes? The live version stays as it is."
            : "Delete this offer? It was never published, so the whole offer goes."
        }
        confirmLabel={live ? "Discard" : "Delete"}
        busyLabel="Saving…"
        destructive
        onConfirm={discard}
      />
      <ConfirmModal
        isOpen={confirming === "archive"}
        onClose={() => setConfirming(null)}
        title="Archive offer"
        message="Archive this offer? Fans can no longer use it, its QR codes stop working and any draft is deleted. Its history is kept."
        confirmLabel="Archive"
        busyLabel="Archiving…"
        destructive
        onConfirm={() => act("archive")}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href={routes.ui.sponsor.affiliateOffers}
      className="self-start inline-flex items-center gap-1.5 text-sm text-[#c9b8ff] hover:text-white"
    >
      <ArrowLeft className="size-4" /> All offers
    </Link>
  );
}
