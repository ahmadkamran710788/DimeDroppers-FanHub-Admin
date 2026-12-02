"use client";

import { useEffect, useState } from "react";
import ConfirmModal from "@/components/common/confirm-modal";
import Input from "@/components/common/input";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { money, toCents } from "@/components/organization/billing-info/data";
import { routes } from "@/utils/routes";
import type {
  OrgBalance,
  WithdrawResult,
  WithdrawalQuote,
} from "@/utils/types/org-billing";

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: OrgBalance;
  // After the POST: the withdrawal started (or a setup link came back instead).
  onDone: (result: WithdrawResult) => void;
  // A refusal that means the balance on screen is out of date.
  onStale: () => void;
}

// Amount → Stripe's fee and what reaches the bank (GET /withdrawals/quote, again as the amount changes), then
// POST /withdrawals. Nothing is saved until Withdraw.
export default function WithdrawModal({
  isOpen,
  onClose,
  balance,
  onDone,
  onStale,
}: WithdrawModalProps) {
  const all = (balance.availableCents / 100).toFixed(2);
  const [amount, setAmount] = useState(all);
  // The last fee answer, for the amount it was asked for (a failure keeps its message instead).
  const [answer, setAnswer] = useState<{
    cents: number;
    quote: WithdrawalQuote | null;
    message?: string;
  } | null>(null);
  const [error, setError] = useState("");

  const cents = toCents(amount);
  const min = balance.minimumWithdrawalCents;
  // Checked here first; the quote and the POST check again.
  const localError =
    cents === null
      ? "Enter an amount like 30 or 30.50."
      : cents < min
        ? `The minimum withdrawal is ${money(min)}.`
        : cents > balance.availableCents
          ? `You can withdraw up to ${money(balance.availableCents)}.`
          : "";

  // The fee for this amount, 400 ms after typing stops. (The page mounts the dialog only while it is open, so
  // each opening starts again at everything available.)
  useEffect(() => {
    if (cents === null || localError) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const res = await sponsorRequest<WithdrawalQuote>(
        "GET",
        routes.api.orgWithdrawalQuote,
        { params: { amountCents: cents } },
      );
      if (cancelled) return;
      setAnswer({
        cents,
        quote: res.view ?? null,
        message: res.view
          ? undefined
          : (res.message ?? "Couldn't work out the fee. Try again."),
      });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cents, localError]);

  const withdraw = async () => {
    if (cents === null || localError) return false;
    const res = await sponsorRequest<WithdrawResult>(
      "POST",
      routes.api.orgWithdrawals,
      { body: { amountCents: cents } },
    );
    if (!res.view) {
      setError(res.message ?? "Couldn't start the withdrawal. Try again.");
      if (res.status === 400 || res.status === 409) onStale();
      return false;
    }
    onDone(res.view);
    return true;
  };

  // Only the answer for the amount in the field counts; until it comes, the fee is loading.
  const current = !localError && answer?.cents === cents ? answer : null;
  const quote = current?.quote ?? null;
  const quoting = !localError && !current;
  const shownError = error || current?.message || "";
  const ready = !!quote;

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      title="Withdraw"
      message={`Send your earnings to your bank. Available: ${money(balance.availableCents)}.`}
      confirmLabel={
        cents && !localError ? `Withdraw ${money(cents)}` : "Withdraw"
      }
      busyLabel="Withdrawing…"
      confirmDisabled={!ready}
      onConfirm={withdraw}
      className="sm:w-[440px]"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <Input
            label="Amount"
            name="withdraw-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            icon={<span className="text-base">$</span>}
            error={localError || undefined}
          />
          <Button
            variant="text"
            size="sm"
            label={`Withdraw all ${money(balance.availableCents)}`}
            onClick={() => setAmount(all)}
            className="self-start px-0 text-[#4338ca] font-semibold hover:text-[#312e81]"
          />
        </div>

        <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-sm text-midnight-navy">
          {quoting && !localError ? (
            <Loader className="col-span-2 m-2" />
          ) : quote && !localError ? (
            <>
              <dt>Stripe payout fee</dt>
              <dd className="text-right tabular-nums">
                {money(quote.feeCents)}
              </dd>
              {quote.monthlyFeeCents > 0 && (
                <dd className="col-span-2 -mt-1 text-xs text-midnight-navy/60">
                  Includes the {money(quote.monthlyFeeCents)} monthly account
                  fee (first withdrawal this month).
                </dd>
              )}
              <dt className="font-semibold">To your bank</dt>
              <dd className="text-right font-semibold tabular-nums">
                {money(quote.netAmountCents)}
              </dd>
            </>
          ) : null}
        </dl>

        {shownError && <p className="text-sm text-error">{shownError}</p>}
      </div>
    </ConfirmModal>
  );
}
