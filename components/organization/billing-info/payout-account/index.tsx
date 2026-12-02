"use client";

import Link from "next/link";
import { ExternalLink, Landmark } from "lucide-react";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import { PANEL, SECTION_HEADING, SMALL_OUTLINE_BUTTON } from "@/components/sponsor/billing-info/data";
import { ACCOUNT_TONE, PILL, bankLabel, payoutAction } from "@/components/organization/billing-info/data";
import type { PayoutAccount as Account } from "@/utils/types/org-billing";

interface PayoutAccountProps {
  account: Account | null;
  // Opening Stripe (the link is being asked for).
  opening: boolean;
  onOpen: () => void;
  // Why Stripe couldn't be opened (the backend's message), shown under the card; `needsContactEmail` adds a link
  // to the Profile, where the missing contact email is added (400 from the link endpoint).
  setupError?: { message: string; needsContactEmail: boolean } | null;
}

// Where withdrawals go: the school's Stripe payout account. Set up, continued and changed on Stripe's own page
// (a new tab); the page reloads this when the tab is back in focus.
export default function PayoutAccount({ account, opening, onOpen, setupError }: PayoutAccountProps) {
  const action = payoutAction(account);
  const bank = account ? bankLabel(account.bankName, account.bankLast4) : null;
  const due = account?.status === "RESTRICTED" && account.requirementsDueCount > 0 ? account.requirementsDueCount : 0;

  return (
    <section aria-labelledby="payout-account-title" className="flex flex-col gap-3.5">
      <h3 id="payout-account-title" className={SECTION_HEADING}>
        Payout account
      </h3>
      <div className={cn(PANEL, "flex flex-wrap items-center gap-4 p-4 sm:p-5")}>
        <span className="size-11 shrink-0 rounded-[12px] bg-[#1c1f2a] flex items-center justify-center text-[#8ea2ff]">
          <Landmark className="size-5" strokeWidth={1.8} aria-hidden />
        </span>
        <div className="flex-[1_1_240px] min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-semibold">{account ? account.statusLabel : "Not set up"}</span>
            {account && (
              <span className={cn(PILL, ACCOUNT_TONE[account.status])}>
                {account.status === "VERIFIED" ? "Ready" : account.status === "DISABLED" ? "Disabled" : "Action needed"}
              </span>
            )}
          </div>
          <span className="text-[13px] text-[#a1a1aa] break-words">
            {!account
              ? "Set up your Stripe payout account to withdraw your earnings to your bank."
              : account.status === "DISABLED"
                ? "Payouts are disabled for this account. Contact support."
                : due
                  ? `Stripe needs ${due} more ${due === 1 ? "item" : "items"} before payouts can start.`
                  : (bank ?? "Bank details are filled in on Stripe.")}
          </span>
        </div>
        {action && (
          <Button
            label={opening ? "Opening…" : action}
            icon={<ExternalLink className="size-4" aria-hidden />}
            iconPosition="end"
            onClick={onOpen}
            disabled={opening}
            className={cn(SMALL_OUTLINE_BUTTON, "px-4")}
          />
        )}
      </div>
      {setupError && (
        <p role="alert" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#fca5a5]">
          {setupError.message}
          {setupError.needsContactEmail && (
            <Link href={routes.ui.profile} className="font-semibold text-[#8ea2ff] underline hover:text-white">
              Go to Profile
            </Link>
          )}
        </p>
      )}
    </section>
  );
}
