import type { Metadata } from "next";
import { AffiliateProgramProvider } from "@/context/affiliate-program";
import AffiliateShell from "@/components/sponsor/affiliate-program/shell";

export const metadata: Metadata = {
  title: "Dime Sponsors · Affiliate Program",
};

// Every Affiliate Program tab shares the program's overview, its join gate and the tab bar.
export default function AffiliateProgramLayout({ children }: { children: React.ReactNode }) {
  return (
    <AffiliateProgramProvider>
      <AffiliateShell>{children}</AffiliateShell>
    </AffiliateProgramProvider>
  );
}
