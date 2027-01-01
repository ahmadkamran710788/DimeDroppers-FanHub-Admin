"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { clearFanhubSession } from "@/utils/auth/session";
import { useAuth } from "@/context/auth";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";
import ProfileAvatar from "@/components/common/profile-avatar";
import { useSetup } from "@/context/setup";

// Figma "Profile menu": the account pages, a divider, then Sign Out in red. Settings has no page yet, so it
// goes nowhere, as in the sidebar.
const ACCOUNT_LINKS = [
  { icon: "/icons/icon-menu-user.svg", label: "Organization Profile", href: routes.ui.profile },
  { icon: "/icons/icon-menu-credit-card.svg", label: "Billing Info", href: routes.ui.billingInfo },
  { icon: "/icons/icon-menu-settings.svg", label: "Settings", href: "#" },
];

// "TL" for Twin Lakes Academy: the first letters of the name's first two words (Figma "Initials").
const orgInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[a-z0-9]/i.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// A 40px row: 18px icon, 12px gap, Inter Regular 14/20. The open page's row (and a hovered one) gets the 6% fill.
const ACCOUNT_ITEM = cn(MENU_ITEM, "flex items-center gap-3 hover:bg-[#ffffff0f]");

interface HeaderProps {
  className?: string;
  title?: string;
  onMenuClick?: () => void;
}

export default function Header({ className, title = "Setup Wizard", onMenuClick }: HeaderProps) {
  const { org, clearAuth } = useAuth();
  const pathname = usePathname();
  // FanHub AI opens only from here (it has no sidebar item); on its page the button is filled.
  const onFanhubAi = pathname === routes.ui.fanhubAi;
  // The organisation's logo on the avatar (the user icon until it loads, or when it has none).
  const { savedSchool } = useSetup();
  const [open, setOpen] = useState(false);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  async function handleSignOut() {
    setOpen(false);
    clearFanhubSession();
    clearAuth();
    await fetch(routes.api.proxyAuthSignout, { method: "POST" });
    // Full-page navigation (not router.replace) so the whole client state is torn
    // down and rebuilt fresh on the sign-in page. `replace` drops the current
    // (now signed-out) entry from history.
    window.location.replace(routes.ui.signIn);
  }

  return (
    <>
      <header
        className={cn(
          // Redesign "Topbar": 80px with its 1px bottom border, 40px in, 24px between the parts.
          // z-20 keeps header tooltips above the page content (main is z-10).
          // Phones: 12px between them and 36px round buttons with 20px icons, so the title has room and isn't dwarfed.
          "relative z-20 h-20 flex items-center gap-3 max-[359px]:gap-1.5 sm:gap-6 px-4 lg:px-10 shrink-0",
          "bg-[#00000099] border-b border-[#ffffff26]",
          className
        )}
      >
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden w-8 h-8 max-sm:-ml-1 shrink-0 flex items-center justify-center text-white"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
        {/* On phones the title wraps onto a second line instead of being cut off. */}
        <h1 className="flex-1 min-w-0 line-clamp-2 sm:line-clamp-1 font-display font-extrabold text-xl max-[359px]:text-lg leading-[22px] max-[359px]:leading-5 sm:leading-5 lg:text-[28px] lg:leading-9 uppercase text-white">
          {title}
        </h1>

        {/* Figma "Ask FanHub AI": a 42px pill with a 1px pink-to-blue rim (the CTA gradient) and a 24px icon; on FanHub AI
            itself (Figma 8.1–8.5) filled with that gradient and a white 24px zap. On phones only the icon shows, in a 36px circle. */}
        <Link
          href={routes.ui.fanhubAi}
          aria-label="Ask FanHub AI"
          aria-current={onFanhubAi ? "page" : undefined}
          className={cn(
            "shrink-0 inline-flex items-center justify-center sm:justify-start gap-2 size-9 sm:size-auto sm:min-w-[180px] rounded-[99px] text-base font-semibold leading-6 text-white",
            // Filled, the rim doesn't show in Figma: the gradient runs under a clear 1px border (same 180×42 size).
            onFanhubAi
              ? "sm:px-4 sm:py-2 border border-transparent bg-origin-border bg-[linear-gradient(197.5deg,#ff34bf_12.48%,#638bfe_100.02%)]"
              : // The rim is drawn over the fill, so its 1px is part of the padding.
                "sm:px-[17px] sm:py-[9px] bg-[#ffffff0f] gradient-ring [--ring-width:1px] [--ring-image:linear-gradient(197.5deg,#ff34bf_12.48%,#638bfe_100.02%)]"
          )}
        >
          {onFanhubAi ? (
            <Image src="/icons/icon-zap.svg" alt="" width={24} height={24} className="shrink-0 size-5 sm:size-6" />
          ) : (
            <Image src="/icons/icon-sparkles.svg" alt="" width={24} height={24} className="shrink-0 size-5 sm:size-6" />
          )}
          <span className="hidden sm:inline">Ask FanHub AI</span>
        </Link>

        {/* Nothing sends notifications yet, so the design's unread dot isn't shown. */}
        <button
          type="button"
          className="relative size-10 max-sm:size-9 shrink-0 rounded-full bg-[#ffffff0f]"
          aria-label="Notifications"
        >
          <Image src="/icons/icon-bell-redesign.svg" alt="" width={24} height={24} className="absolute left-2 top-[8.5px] max-sm:top-2 max-sm:size-5" />
        </button>

        {/* Figma "Organization": the 200px name block, then the 40px avatar 16px after it. Below 1280px the name
            block would cut the page title, so only the avatar shows (its menu also opens the profile). */}
        <div className="flex shrink-0 items-center gap-4">
          {org && (
            <div className="hidden xl:flex w-[200px] flex-col items-end text-right">
              <span className="w-full truncate text-base font-semibold leading-6 text-white">{org.name}</span>
              {/* Figma: an underlined white "View Profile" (14/19) under the name. */}
              <Link
                href={routes.ui.profile}
                className="max-w-full truncate text-sm leading-[19px] text-white underline decoration-from-font underline-offset-auto hover:text-white/80"
              >
                View Profile
              </Link>
            </div>
          )}
          {/* Redesign "Avatar + hint": the 40px logo (32x34 inside), or the organisation's initials; opens the
              account menu. */}
          <button
            ref={avatarRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Account menu"
            onClick={() => (open ? close() : setOpen(true))}
            className="flex shrink-0 items-center rounded-full focus:outline-none"
          >
            <ProfileAvatar
              logoUrl={savedSchool?.logoUrl}
              initials={org?.name ? orgInitials(org.name) : undefined}
              className="max-sm:size-9"
              imageClassName="max-sm:w-[29px] max-sm:h-[30.5px]"
            />
          </button>
        </div>
      </header>

      {/* Figma: 240 wide, at y 69 (the avatar ends at 59.5), right edges lined up. */}
      {open && (
        <FloatingPanel anchorRef={avatarRef} onClose={close} offset={9} className="w-60">
          <div role="menu" className="flex flex-col gap-1">
            {/* The sidebar has no Profile link (the design leaves it out), so it opens from here. */}
            {ACCOUNT_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                role="menuitem"
                onClick={close}
                className={cn(ACCOUNT_ITEM, pathname === item.href && "bg-[#ffffff0f]")}
              >
                <Image src={item.icon} alt="" width={18} height={18} className="shrink-0" />
                {item.label}
              </Link>
            ))}
            <div className="h-px shrink-0 bg-[#ffffff14]" />
            <button type="button" role="menuitem" onClick={handleSignOut} className={cn(ACCOUNT_ITEM, "text-[#f05c5c]")}>
              <Image src="/icons/icon-menu-sign-out.svg" alt="" width={18} height={18} className="shrink-0" />
              Sign Out
            </button>
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
