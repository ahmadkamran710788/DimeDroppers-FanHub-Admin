"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorList, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useSponsorAccount } from "@/components/sponsor/use-sponsor-account";
import { useAffiliateProgram } from "@/context/affiliate-program";
import ReasonConfirm from "@/components/sponsor/affiliate-program/organizations/reason-confirm";
import QrCard from "@/components/sponsor/affiliate-program/offers/qr-codes/qr-card";
import CounterSign from "@/components/sponsor/affiliate-program/offers/qr-codes/counter-sign";
import { benefitText, storeLine } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantQrCode, Offer } from "@/utils/types/affiliate-program";

interface QrCodesProps {
  offer: Offer;
}

type Pending = { qr: MerchantQrCode; action: "reissue" | "revoke" };

// The offer's QR codes, one per store, active first. They're made when the offer is published (and for stores a
// later version adds); a store dropped from the offer or an archived offer has its code revoked by the server.
export default function QrCodes({ offer }: QrCodesProps) {
  const account = useSponsorAccount();
  const { readOnly } = useAffiliateProgram();
  const [codes, setCodes] = useState<{ items?: MerchantQrCode[]; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [printing, setPrinting] = useState<MerchantQrCode | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const reload = useCallback(() => setLoads((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    // `data` is the list itself here, not data[0].
    sponsorList<MerchantQrCode>(routes.api.merchantOfferQrCodes(offer.id)).then((r) => {
      if (!cancelled) setCodes({ items: r.items, error: r.items ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [offer.id, offer.updatedAt, loads]);

  async function run({ qr, action }: Pending, reason: string | null) {
    const r = await sponsorRequest<MerchantQrCode>("POST", routes.api.merchantQrAction(offer.id, qr.id, action), {
      body: reason ? { reason } : {},
    });
    if (!r.view) {
      toast.error(r.message ?? "Couldn't save, please try again.");
      if (r.status === 409) reload();
      return false;
    }
    toast.success(action === "reissue" ? "New QR code issued. Print it: the old one stopped working" : "QR code revoked");
    reload();
    return true;
  }

  const version = offer.live;
  const canManage = !readOnly && (offer.status === "PUBLISHED" || offer.status === "PAUSED");
  const merchant = account?.brandName || account?.displayName || "Our store";

  return (
    <section aria-label="QR codes" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>QR codes</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          One code per store. Fans scan it in the Fan Hub app after checkout and upload their receipt. Use the SVG
          for print.
        </p>
      </div>

      {!codes ? (
        <Loader />
      ) : !codes.items ? (
        <LoadProblem message={`Couldn't load the QR codes: ${codes.error}`} onRetry={reload} />
      ) : codes.items.length === 0 ? (
        <p className={EMPTY}>
          {offer.live ? "No QR codes yet." : "Each store gets its QR code when the offer is published."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {codes.items.map((qr) => (
            <QrCard
              key={qr.id}
              offerId={offer.id}
              qr={qr}
              canManage={canManage}
              onPrint={setPrinting}
              onReissue={(code) => setPending({ qr: code, action: "reissue" })}
              onRevoke={(code) => setPending({ qr: code, action: "revoke" })}
            />
          ))}
        </div>
      )}

      {printing?.link && version && (
        <CounterSign
          link={printing.link}
          merchant={merchant}
          offerTitle={version.title}
          benefit={version.benefitType === "NONE" ? "" : benefitText(version)}
          store={printing.location ? storeLine(printing.location) : ""}
          onDone={() => setPrinting(null)}
        />
      )}

      <ReasonConfirm
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        title={pending?.action === "revoke" ? "Revoke QR code" : "Re-issue QR code"}
        message={
          pending?.action === "revoke"
            ? "Revoke this code? Printed copies stop working at once and no new code replaces it."
            : "Issue a new code for this store? Printed copies of the current one stop working at once."
        }
        confirmLabel={pending?.action === "revoke" ? "Revoke" : "Re-issue"}
        busyLabel="Saving…"
        destructive={pending?.action === "revoke"}
        onConfirm={(reason) => (pending ? run(pending, reason) : Promise.resolve(false))}
      />
    </section>
  );
}
