import type { Metadata } from "next";
import MerchantProgram from "@/components/sponsor/merchant-program";

export const metadata: Metadata = {
  title: "Dime Sponsors · Merchant Program",
};

export default function MerchantProgramPage() {
  return <MerchantProgram />;
}
