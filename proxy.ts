import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { routes } from "@/utils/routes";
import { SUPER_ADMIN_ROLE } from "@/utils/types/auth";

// Next.js 16 renamed the `middleware` file convention to `proxy`. This runs the
// auth guard before routes render: unauthenticated users are sent to sign-in,
// and signed-in users are kept out of the auth pages.
//
// The gate is the *refresh* token, not the access token. The refresh token is the
// real session (30 days); the access token is a short-lived credential that goes
// stale routinely and is renewed transparently by /api/auth/token and
// /api/auth/refresh (utils/auth/upstream), which apiCall uses.
//
// Gating on the access token instead would log the user out every time it expired,
// because this check runs before Next renders anything — so the client-side code
// that could refresh never gets to run.
//
// Presence is a coarse signal only: cookies are httpOnly and real authorization is
// enforced upstream. A dead refresh token still reaches the API, which rejects it;
// the refresh then clears the cookies so the next navigation lands here.

const SETUP_WIZARD_DEFAULT = "/setup-wizard/organization-details";
const SIGN_IN = "/auth/sign-in";
const SPONSOR_PANEL = "/sponsor";
const SPONSOR_HOME = "/sponsor/sponsorships";
// The super admin's only page, and the files it draws with (public/graphics-studio: fonts, mobile.js).
const STUDIO = routes.ui.superAdmin.graphicsStudio;
// The backend has no super admin role yet, so until it does an organiser can open the studio by its
// link (nothing in the panel points to it). Set this to false once the role signs in: then only a
// super admin gets in.
const STUDIO_OPEN_TO_ORGANISERS = true;

// The same sign-in serves organisers, sponsors and the super admin; the `accountRole` cookie (set by it)
// keeps each in its own panel. No cookie (a session from before it existed) is an organiser.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public pages reachable without a session (and without being bounced when signed in): the
  // claim/registration flow. Let them through before the auth gate below runs. The path comes from
  // routes.ui so renaming it there updates this guard too.
  if (pathname === routes.ui.fanhubClaim || pathname.startsWith(`${routes.ui.fanhubClaim}/`)) {
    return NextResponse.next();
  }

  const hasSession = request.cookies.has("refreshToken");
  const isAuthPage = pathname.startsWith("/auth");
  const role = request.cookies.get("accountRole")?.value;
  const isSponsor = role === "SPONSOR";
  const isSuperAdmin = role === SUPER_ADMIN_ROLE;
  const isSponsorPage = pathname === SPONSOR_PANEL || pathname.startsWith(`${SPONSOR_PANEL}/`);
  const isStudioPage = pathname === STUDIO || pathname.startsWith(`${STUDIO}/`);
  // Where each account lands after sign-in, and is sent back to from a page that isn't its own.
  const home = isSuperAdmin ? STUDIO : isSponsor ? SPONSOR_HOME : SETUP_WIZARD_DEFAULT;

  if (!hasSession && !isAuthPage) {
    return NextResponse.redirect(new URL(SIGN_IN, request.url));
  }

  if (hasSession && isAuthPage) {
    return NextResponse.redirect(new URL(home, request.url));
  }

  // A super admin only has the studio. Nobody else has it, except an organiser while the role doesn't exist.
  if (hasSession && isSuperAdmin !== isStudioPage) {
    const organiserByLink = isStudioPage && !isSponsor && STUDIO_OPEN_TO_ORGANISERS;
    if (!organiserByLink) return NextResponse.redirect(new URL(home, request.url));
  }

  // A sponsor only has the sponsor panel; an organiser doesn't have it.
  if (hasSession && isSponsor !== isSponsorPage) {
    return NextResponse.redirect(new URL(home, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  //
  // Exclude all of `_next` and `__nextjs`, not just `_next/static` and
  // `_next/image`. The dev server's HMR socket (`/_next/webpack-hmr`) and the
  // error-overlay endpoints (`/__nextjs_original-stack-frame`) are otherwise
  // matched here and, while signed out, redirected to sign-in — which kills
  // Fast Refresh and makes the dev client eventually force a full reload.
  //
  // Note that Next still runs proxy for `_next/data` routes even though they
  // are excluded here, so page-level protection is not weakened.
  //
  // `photobooth-sw.js` is the image cache's service worker; the browser re-fetches it to check for
  // updates, and a signed-out redirect to sign-in would fail that check.
  matcher: [
    "/((?!api|_next|__nextjs|favicon.ico|images|icons|photobooth-sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
