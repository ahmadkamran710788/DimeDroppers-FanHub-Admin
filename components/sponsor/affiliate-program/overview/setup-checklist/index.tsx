import Link from "next/link";
import { Circle, CircleCheck, CircleDashed } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import { HINT_LINK } from "@/components/sponsor/styles";
import { PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantBilling, MerchantLocation, MerchantOverview } from "@/utils/types/affiliate-program";

interface SetupChecklistProps {
  overview: MerchantOverview;
  // null until loaded (or when it failed).
  billing: MerchantBilling | null;
  // The stores that take part (first 100), or undefined until loaded.
  activeStores: MerchantLocation[] | undefined;
  liveOffers: number | undefined;
  // The billing, the stores or the offer counts are still loading: no step is shown until they're all in.
  loading: boolean;
}

// done: true / false, or null while it isn't known (not loaded, or a backend without the card-linked fields).
interface Step {
  title: string;
  done: boolean | null;
  detail: string;
  link?: { href: string; label: string };
}

// The merchant's setup in order (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §3): the agreement and automatic payment
// from the overview and billing, the stores and their merchant IDs from the stores that take part, and a live
// offer. No test purchase step: since 15 Dec 2026 a store is verified once its merchant IDs are accepted. Shown on the Overview for every merchant, done or not; it waits for everything to load, so a
// step never shows as unknown and then flips.
export default function SetupChecklist({ overview, billing, activeStores, liveOffers, loading }: SetupChecklistProps) {
  const { agreement, locationCounts } = overview;
  const autopay = billing?.autopay;
  const verifications = activeStores?.map((s) => s.merchant?.cardVerification);
  const known = verifications && verifications.every(Boolean) ? verifications.map((v) => v!.status) : null;
  const active = locationCounts.active;
  const count = (status: string) => known?.filter((s) => s === status).length ?? 0;
  const verified = count("VERIFIED");
  // What still stands between the stores and "verified", e.g. "1 being checked · 1 needs merchant IDs".
  const waiting = [
    count("MIDS_PENDING") && `${count("MIDS_PENDING")} being checked`,
    count("NO_MIDS") && `${count("NO_MIDS")} ${count("NO_MIDS") === 1 ? "needs" : "need"} merchant IDs`,
    count("MID_REJECTED") && `${count("MID_REJECTED")} not accepted, check and save again`,
  ].filter(Boolean);
  const storesLink = { href: routes.ui.sponsor.affiliateStores, label: "Go to Stores" };

  const steps: Step[] = [
    {
      title: "Accept the merchant agreement",
      done: !agreement.needsAcceptance,
      detail: agreement.acceptedVersion ? `Version ${agreement.acceptedVersion} accepted` : "Not accepted yet",
    },
    {
      title: "Turn on automatic payment",
      done: autopay ? autopay.enabled : null,
      detail: autopay?.needsNewConsent
        ? `Accept the new terms (version ${autopay.termsVersion}) so cashback can be sent`
        : "Required: it pays your commission and the cashback fans get",
      link: autopay?.enabled ? undefined : { href: routes.ui.sponsor.affiliateBilling, label: "Go to Billing" },
    },
    {
      title: "Switch your stores on",
      done: active > 0,
      detail: `${active} of ${locationCounts.total} ${locationCounts.total === 1 ? "store takes" : "stores take"} part`,
      link: active > 0 ? undefined : storesLink,
    },
    // Done only once every store taking part is verified: a store is verified by itself when the card network
    // accepts its merchant IDs, so saved IDs that are still being checked don't count yet.
    {
      title: "Add each store's merchant IDs",
      done: active === 0 ? false : known ? verified === known.length : null,
      detail:
        active === 0
          ? "Switch a store on first"
          : known
            ? [`${verified} of ${known.length} verified`, ...waiting].join(" · ")
            : "—",
      link: storesLink,
    },
    {
      title: "Publish an offer",
      done: liveOffers === undefined ? null : liveOffers > 0,
      detail: liveOffers ? `${liveOffers} live` : "Whole store, with any cashback you choose",
      link: liveOffers ? undefined : { href: routes.ui.sponsor.affiliateOffers, label: "Go to Offers" },
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;

  return (
    <section aria-label="Get set up" aria-busy={loading} className={PANEL}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className={PANEL_TITLE}>Get set up</h3>
        {!loading && (
          <span className={cn("text-[15px]", allDone ? "font-semibold text-[#a3e3a5]" : "text-[#bdbdbd]")}>
            {allDone ? `All ${steps.length} done` : `${doneCount} of ${steps.length} done`}
          </span>
        )}
      </div>
      {loading ? (
        <Loader size="sm" className="justify-start py-2" />
      ) : (
        <ol className="flex flex-col gap-2">
          {steps.map((step) => {
            const Icon = step.done ? CircleCheck : step.done === null ? CircleDashed : Circle;
            return (
              <li
                key={step.title}
                className="flex max-sm:flex-wrap items-start gap-3 max-sm:gap-y-2 rounded-[12px] border border-[#262626] bg-[#0b0b0b] px-4 py-3"
              >
                <Icon
                  aria-hidden
                  className={cn("size-5 shrink-0 mt-0.5", step.done ? "text-[#a3e3a5]" : "text-[#6b6b6b]")}
                />
                <div className="flex-1 min-w-0">
                  <p className={cn("text-[15px] font-semibold", step.done && "text-[#bdbdbd]")}>
                    <span className="sr-only">{step.done ? "Done: " : "To do: "}</span>
                    {step.title}
                  </p>
                  <p className="text-sm text-[#a8a8a8]">{step.detail}</p>
                </div>
                {!step.done && step.link && (
                  <Link href={step.link.href} className={cn(HINT_LINK, "text-sm shrink-0 mt-0.5 max-sm:mt-0 max-sm:basis-full max-sm:pl-8")}>
                    {step.link.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
