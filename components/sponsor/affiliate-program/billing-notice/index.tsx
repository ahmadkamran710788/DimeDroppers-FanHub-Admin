import Link from "next/link";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { MerchantBilling, MerchantProgram } from "@/utils/types/affiliate-program";

interface BillingNoticeProps {
  billing: MerchantBilling;
  program: MerchantProgram;
}

const BOX = "rounded-[12px] border px-4 py-3 text-[15px] flex flex-wrap items-center gap-x-3 gap-y-1";
const RED = "border-[#5a2a2a] bg-[#2a1414] text-[#ffb4b4]";
const AMBER = "border-[#5a3a12] bg-[#2a1d0c] text-[#ffd9b3]";
const LINK = "font-bold text-white underline hover:text-[#c9b8ff]";

// A short billing warning above the tab bar, on every tab but Billing (which has the full banner and the actions,
// FANHUB_MERCHANT_BILLING_FRONTEND.md §2): offers paused by a billing hold, or automatic payment not set up /
// waiting for the new terms, without which offers can't be published or resumed. Nothing when all is well.
export default function BillingNotice({ billing, program }: BillingNoticeProps) {
  const { hold, autopay } = billing;
  const notice = hold.active
    ? {
        tone: RED,
        text: `Your offers are paused: ${(hold.message ?? "your last commission payment did not go through").replace(/[.!]?$/, ".")}`,
        link: "Go to Billing",
      }
    : program.status !== "ACTIVE" || autopay.enabled
      ? null
      : autopay.needsNewConsent
        ? {
            tone: AMBER,
            text: "The automatic payment terms changed to cover fan cashback. Accept the new terms so cashback can be sent and offers can be published or resumed.",
            link: "Review terms",
          }
        : {
            tone: AMBER,
            text: "Automatic payment is required: choose a card or bank account to publish or resume offers and send fan cashback.",
            link: "Set it up",
          };
  if (!notice) return null;

  return (
    <div role="alert" className={cn(BOX, notice.tone)}>
      <span>{notice.text}</span>
      <Link href={routes.ui.sponsor.affiliateBilling} className={LINK}>
        {notice.link}
      </Link>
    </div>
  );
}
