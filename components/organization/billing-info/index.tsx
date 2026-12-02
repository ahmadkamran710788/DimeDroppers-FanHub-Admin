"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import Tabs from "@/components/common/tabs";
import Pagination from "@/components/common/pagination";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { PANEL, SECTION_HEADING } from "@/components/sponsor/billing-info/data";
import { money } from "@/components/organization/billing-info/data";
import PayoutAccount from "@/components/organization/billing-info/payout-account";
import BalanceCards from "@/components/organization/billing-info/balance-cards";
import WithdrawModal from "@/components/organization/billing-info/withdraw-modal";
import EarningsList from "@/components/organization/billing-info/earnings-list";
import WithdrawalsList from "@/components/organization/billing-info/withdrawals-list";
import { useBillingList } from "@/components/organization/billing-info/use-billing-list";
import type {
  OrgBalance,
  OrgBillingInfo,
  OrgEarning,
  OrgWithdrawal,
  PayoutLink,
  WithdrawResult,
} from "@/utils/types/org-billing";

const HISTORY_TABS = ["Earnings", "Withdrawals"] as const;
type HistoryTab = (typeof HISTORY_TABS)[number];

// Billing Info (FANHUB_ORG_BILLING_FRONTEND.md): the school's share of what Joe's Pizza and other merchants pay
// becomes its balance; it withdraws to its own bank through its Stripe payout account.
// - Payout account: set up, continued and changed on Stripe's page in a new tab; everything is read again when
//   this tab is back in focus (no return page of our own).
// - Earnings: Available / On hold / Expected / Paid out, and Withdraw (fee shown before confirming).
// - History: earnings and withdrawals, page by page.
export default function BillingInfoPage() {
  const [info, setInfo] = useState<OrgBillingInfo | null>(null);
  const [balance, setBalance] = useState<OrgBalance | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [setupError, setSetupError] = useState<{ message: string; needsContactEmail: boolean } | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [tab, setTab] = useState<HistoryTab>("Earnings");
  const earnings = useBillingList<OrgEarning>(routes.api.orgEarnings);
  const withdrawals = useBillingList<OrgWithdrawal>(routes.api.orgWithdrawals);
  const reloadEarnings = earnings.reload;
  const reloadWithdrawals = withdrawals.reload;

  const load = useCallback(async () => {
    const [i, b] = await Promise.all([
      sponsorRequest<OrgBillingInfo>("GET", routes.api.orgBillingInfo),
      sponsorRequest<OrgBalance>("GET", routes.api.orgBalance),
    ]);
    if (i.view) setInfo(i.view);
    if (b.view) setBalance(b.view);
    setLoadError(
      i.view && b.view
        ? null
        : (i.message ?? b.message ?? "Couldn't load your billing info."),
    );
  }, []);

  // On open, and again whenever this tab is back in focus (after Stripe's tab, or a withdrawal moving on).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the API; its answer sets the state
    load();
    const onFocus = () => {
      load();
      reloadEarnings();
      reloadWithdrawals();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [load, reloadEarnings, reloadWithdrawals]);

  // Stripe's setup page (or, once ready, its dashboard) in a new tab. The tab is opened on the click itself,
  // so the browser doesn't block it, then sent to the link once it arrives (it expires in minutes).
  const openStripe = async () => {
    const tabRef = window.open("", "_blank");
    setOpening(true);
    setSetupError(null);
    const res = await sponsorRequest<PayoutLink>(
      "POST",
      routes.api.orgPayoutAccountLink,
    );
    setOpening(false);
    if (!res.view) {
      tabRef?.close();
      // 400: no contact email (Stripe needs one) → a link to the Profile; 502: Stripe refused; 503: payouts
      // aren't switched on yet. Each shows the backend's own message under the payout account.
      setSetupError({
        message: res.message ?? "Couldn't open Stripe. Try again.",
        needsContactEmail: res.status === 400,
      });
      return;
    }
    if (tabRef) tabRef.location.href = res.view.url;
    else window.location.href = res.view.url;
  };

  const ready = info?.payoutAccount?.status === "VERIFIED";
  const disabled = info?.payoutAccount?.status === "DISABLED";

  const onWithdraw = () => {
    // Without a ready payout account, Withdraw starts its setup instead.
    if (!ready) openStripe();
    else setWithdrawing(true);
  };

  const onWithdrawn = (result: WithdrawResult) => {
    setBalance(result.balance);
    if (result.withdrawal) {
      toast.success(
        `${money(result.withdrawal.netAmountCents)} is on its way to your bank.`,
      );
      setTab("Withdrawals");
      withdrawals.setPage(1);
      reloadWithdrawals();
    } else if (result.setup) {
      toast("Set up your payout account to withdraw.");
      window.open(result.setup.url, "_blank");
    }
  };

  // Why Withdraw can't be pressed, or null when it can (a missing account still lets it start setup).
  const hint = !balance
    ? null
    : disabled
      ? "Payouts are disabled. Contact support."
      : !ready
        ? "You'll set up your payout account first."
        : balance.inProgressCents > 0 && !balance.canWithdraw
          ? "A withdrawal is already on its way."
          : balance.availableCents < balance.minimumWithdrawalCents
            ? `The minimum withdrawal is ${money(balance.minimumWithdrawalCents)}.`
            : null;
  const withdrawEnabled =
    !!balance && !disabled && (!ready || balance.canWithdraw);

  const list = tab === "Earnings" ? earnings : withdrawals;

  return (
    <div className="w-full max-w-[880px] flex flex-col gap-7 text-[#f4f4f5]">
      <div className="flex flex-col gap-2.5">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          Billing Info
        </h2>
        <p className="max-w-[640px] text-base sm:text-[17px] leading-[1.55] text-[#a1a1aa]">
          Your share of what merchants pay, and withdrawals to your bank. Bank
          details are kept by Stripe.
        </p>
      </div>

      {!info || !balance ? (
        loadError ? (
          <p className={cn(PANEL, "p-[22px] text-center text-[#a1a1aa]")}>
            {loadError}
          </p>
        ) : (
          <Loader className="m-6" />
        )
      ) : (
        <>
          <PayoutAccount
            account={info.payoutAccount}
            opening={opening}
            onOpen={openStripe}
            setupError={setupError}
          />
          <BalanceCards
            balance={balance}
            holdDays={info.holdDays}
            withdrawEnabled={withdrawEnabled && !opening}
            withdrawHint={hint}
            onWithdraw={onWithdraw}
          />
          {withdrawing && (
            <WithdrawModal
              isOpen={withdrawing}
              onClose={() => setWithdrawing(false)}
              balance={balance}
              onDone={onWithdrawn}
              onStale={load}
            />
          )}
        </>
      )}

      <section
        aria-labelledby="history-title"
        className="flex flex-col gap-3.5"
      >
        <h3 id="history-title" className={SECTION_HEADING}>
          History
        </h3>
        <Tabs tabs={HISTORY_TABS} active={tab} onChange={setTab} />
        <div className={cn(PANEL, "overflow-hidden")}>
          {list.items === null ? (
            list.error ? (
              <p className="p-[22px] text-center text-[#a1a1aa]">
                {list.error}
              </p>
            ) : (
              <Loader className="m-6" />
            )
          ) : list.items.length === 0 ? (
            <p className="p-[22px] text-center text-[#a1a1aa]">
              {tab === "Earnings"
                ? "No earnings yet. Your share appears here once a merchant pays its monthly invoice."
                : "No withdrawals yet."}
            </p>
          ) : tab === "Earnings" ? (
            <EarningsList items={earnings.items ?? []} />
          ) : (
            <WithdrawalsList items={withdrawals.items ?? []} />
          )}
        </div>
        <Pagination
          page={list.page}
          pageCount={list.pageCount}
          onChange={list.setPage}
          className="self-center"
        />
      </section>

      <p className="flex items-center justify-center gap-2 text-sm text-[#a1a1aa]">
        <Lock className="size-4" strokeWidth={1.8} aria-hidden />
        Payouts are handled by Stripe. We never see your bank or tax numbers.
      </p>
    </div>
  );
}
