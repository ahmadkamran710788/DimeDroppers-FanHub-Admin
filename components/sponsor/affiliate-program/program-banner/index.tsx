import type { MerchantProgram } from "@/utils/types/affiliate-program";

interface ProgramBannerProps {
  program: MerchantProgram;
}

// What a suspended or cancelled program means, above the tabs; nothing while it's active.
export default function ProgramBanner({ program }: ProgramBannerProps) {
  if (program.status === "ACTIVE") return null;
  const suspended = program.status === "SUSPENDED";
  return (
    <div
      role="alert"
      className={
        suspended
          ? "rounded-[12px] border border-[#5a2a2a] bg-[#2a1414] px-4 py-3 text-[15px] text-[#ffb4b4]"
          : "rounded-[12px] border border-[#3a3a3a] bg-[#1a1a1a] px-4 py-3 text-[15px] text-[#d4d4d4]"
      }
    >
      <span className="font-bold">{program.statusLabel}. </span>
      {suspended
        ? "Your Affiliate Program is suspended, so fans can't use your offers right now. Contact Dime support to restore it."
        : "The Affiliate Program is cancelled for this account. You can still review open receipts, record returns and see your statements and invoices."}
    </div>
  );
}
