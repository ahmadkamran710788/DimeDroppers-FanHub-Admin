"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import LegalModal from "@/components/auth/sign-up-shared/legal-modal";
import type { LegalDocument } from "@/utils/types/sponsor-profile";

const LINK = "h-auto min-w-0 px-0 text-[13px] font-normal text-[#a1a1aa] underline underline-offset-[3px] hover:text-white";

interface LegalLinksProps {
  // Each null when it couldn't be loaded (its modal then says so).
  terms: LegalDocument | null;
  privacy: LegalDocument | null;
}

// The footer's Terms and Privacy: each opens its document without leaving the sign-in.
export default function LegalLinks({ terms, privacy }: LegalLinksProps) {
  const [reading, setReading] = useState<"terms" | "privacy" | null>(null);
  return (
    <span className="flex gap-4">
      <Button variant="text" label="Terms" onClick={() => setReading("terms")} className={LINK} />
      <Button variant="text" label="Privacy" onClick={() => setReading("privacy")} className={LINK} />
      <LegalModal doc={terms} label="Terms of Service" isOpen={reading === "terms"} onClose={() => setReading(null)} />
      <LegalModal doc={privacy} label="Privacy Policy" isOpen={reading === "privacy"} onClose={() => setReading(null)} />
    </span>
  );
}

// While the documents load: the same two words, not yet clickable, so the footer doesn't shift.
export function LegalLinksPlaceholder() {
  return (
    <span className="flex gap-4 text-[13px] text-[#71717a]" aria-hidden>
      <span>Terms</span>
      <span>Privacy</span>
    </span>
  );
}
