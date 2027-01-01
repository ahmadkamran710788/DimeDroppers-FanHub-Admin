"use client";

import { useCallback, useState } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { SHEET_BUTTON } from "@/components/super-admin/graphics-studio/sheet";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { clearFanhubSession } from "@/utils/auth/session";
import { routes } from "@/utils/routes";

// The super admin's way out of the studio, so another account can sign in. The developer's studio has none:
// this is the one part of the studio that isn't theirs (the comparison tool hides it). It signs out as the
// organisation and sponsor panels do: the session cookies are cleared and the page goes to sign-in.
function SignOutFooter({ onCancel }: { onCancel: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const signOut = async () => {
    setLeaving(true);
    clearFanhubSession();
    await fetch(routes.api.proxyAuthSignout, { method: "POST" }).catch(() => null);
    // A full-page navigation, so nothing of this session stays in memory.
    window.location.replace(routes.ui.signIn);
  };
  return (
    <>
      <StudioButton kind="btn" onClick={onCancel} disabled={leaving} className={SHEET_BUTTON}>
        Cancel
      </StudioButton>
      <StudioButton kind="btn" tone="primary" onClick={signOut} disabled={leaving} className={SHEET_BUTTON}>
        <Icon name="signout" size={18} />
        Sign out
      </StudioButton>
    </>
  );
}

// The button at the right end of the library's top bar. It asks first, in the studio's own dialog.
export default function SignOutButton() {
  const { showSheet, dismissSheet } = useGraphicsStudio();
  const ask = useCallback(() => {
    showSheet({
      title: "Sign out?",
      body: <p className="text-[.94rem] leading-[1.6] text-[#495362]">You’ll go back to the sign-in page. Designs and brand kits saved in this browser stay saved.</p>,
      footer: <SignOutFooter onCancel={dismissSheet} />,
    });
  }, [showSheet, dismissSheet]);
  return (
    <StudioButton kind="iconbtn" data-gs-signout title="Sign out" aria-label="Sign out" onClick={ask}>
      <Icon name="signout" />
    </StudioButton>
  );
}
