import Link from "next/link";
import { routes } from "@/utils/routes";
import { BILLING_ISSUES } from "@/components/sponsor/affiliate-program/data";
import { HINT_LINK } from "@/components/sponsor/styles";

interface BillingIssueLinkProps {
  // The publish / resume issue's code (AUTOPAY_REQUIRED, BILLING_HOLD, …); empty when the error had none.
  code: string;
}

// "Go to Billing" after an issue that is fixed there: automatic payment missing or offers on billing hold
// (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.7). Nothing for any other issue.
export default function BillingIssueLink({ code }: BillingIssueLinkProps) {
  if (!BILLING_ISSUES.has(code)) return null;
  return (
    <>
      {" "}
      <Link href={routes.ui.sponsor.affiliateBilling} className={HINT_LINK}>
        Go to Billing
      </Link>
    </>
  );
}
