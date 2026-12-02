"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorList, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useSponsorAccount } from "@/components/sponsor/use-sponsor-account";
import { useAffiliateProgram } from "@/context/affiliate-program";
import ReasonConfirm from "@/components/sponsor/affiliate-program/organizations/reason-confirm";
import QrCard from "@/components/sponsor/affiliate-program/offers/qr-codes/qr-card";
import CounterSign from "@/components/sponsor/affiliate-program/offers/qr-codes/counter-sign";
import { isStoreCode } from "@/components/sponsor/affiliate-program/offers/qr-codes/store-picker";
import { benefitText, storeLine } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantQrCode, Offer } from "@/utils/types/affiliate-program";

interface QrCodesProps {
  offer: Offer;
  // The store whose code to show (QrStorePicker's key); without one, the first store's.
  store?: string;
  // Beside the version card: the code grows or shrinks to end level with it.
  fill?: boolean;
  className?: string;
}

type Pending = { qr: MerchantQrCode; action: "reissue" | "revoke" };

// A code's store (its id when it has none).
const storeKey = (qr: MerchantQrCode) => qr.location?.sponsorLocationId ?? qr.location?.merchantLocationId ?? qr.id;

// Kept over another code of the same store: the active one, else the newest.
const preferred = (a: MerchantQrCode, b: MerchantQrCode) =>
  a.status !== b.status ? a.status === "ACTIVE" : a.qrVersion > b.qrVersion;

// One code per store: its active code, or, when it has none, its latest revoked one (to bring back). Older,
// replaced codes aren't shown. Active stores first.
function onePerStore(items: MerchantQrCode[]) {
  const byStore = new Map<string, MerchantQrCode>();
  for (const qr of items) {
    const key = storeKey(qr);
    const kept = byStore.get(key);
    if (!kept || preferred(qr, kept)) byStore.set(key, qr);
  }
  return [...byStore.values()].sort((a, b) => Number(b.status === "ACTIVE") - Number(a.status === "ACTIVE"));
}

// The offer's QR codes, one per store (see onePerStore), shown one store at a time: the store picked on the version
// card (QrStorePicker), or the first one, active first. They're made when the offer is published (and for stores a later version
// adds); a store dropped from the offer or an archived offer has its code revoked by the server.
export default function QrCodes({ offer, store, fill = false, className }: QrCodesProps) {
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
  const benefit = version && version.benefitType !== "NONE" ? benefitText(version) : "";
  const stores = codes?.items ? onePerStore(codes.items) : [];
  // Found by store, so a re-issued code (a new id) stays shown.
  const shown = store ? stores.find((qr) => isStoreCode(qr, store)) : stores[0];

  return (
    <section aria-label="QR codes" className={cn(PANEL, className)}>
      {/* The code's own "QR code for <store>" heading is the panel's title once it's loaded. */}
      {!shown && <h3 className={PANEL_TITLE}>QR codes</h3>}
      {!codes ? (
        <Loader />
      ) : !codes.items ? (
        <LoadProblem message={`Couldn't load the QR codes: ${codes.error}`} onRetry={reload} />
      ) : !shown ? (
        <p className={EMPTY}>
          {stores.length > 0
            ? "This store has no QR code yet."
            : offer.live
              ? "No QR codes yet."
              : "Each store gets its QR code when the offer is published."}
        </p>
      ) : (
        <QrCard
          key={shown.id}
          offerId={offer.id}
          qr={shown}
          canManage={canManage}
          onPrint={setPrinting}
          onReissue={(code) => setPending({ qr: code, action: "reissue" })}
          onRevoke={(code) => setPending({ qr: code, action: "revoke" })}
          fill={fill}
        />
      )}

      {printing?.link && version && (
        <CounterSign
          link={printing.link}
          merchant={merchant}
          offerTitle={version.title}
          benefit={benefit}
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
