import { Suspense } from "react";
import type { Metadata } from "next";
import SignIn from "@/components/auth/sign-in";
import LoadedLegalLinks from "@/components/auth/sign-in/loaded-legal-links";
import { LegalLinksPlaceholder } from "@/components/auth/sign-in/legal-links";

export const metadata: Metadata = {
  title: "Dime Fan Hub · Sign in",
};

// The split sign-in (photo panel + form), outside the (card) group's centred shell. The footer's Terms and
// Privacy load on the server after the form is shown, so they never hold the sign-in back.
export default function SignInPage() {
  return (
    <SignIn
      legalLinks={
        <Suspense fallback={<LegalLinksPlaceholder />}>
          <LoadedLegalLinks />
        </Suspense>
      }
    />
  );
}
