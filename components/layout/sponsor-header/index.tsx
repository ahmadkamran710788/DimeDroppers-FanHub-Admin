"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, ShoppingCart } from "lucide-react";
import Button from "@/components/common/button";
import RowActionsMenu from "@/components/common/row-actions-menu";
import { useSponsorAccount } from "@/components/sponsor/use-sponsor-account";
import { useSponsorCart } from "@/context/sponsor-cart";
import { clearFanhubSession } from "@/utils/auth/session";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

interface SponsorHeaderProps {
  title: string;
  onMenuClick: () => void;
}

// Header for the sponsor pages: section title, the cart, messages and notifications, and the sponsor's
// name, brand and logo (or initials). Messages and notifications are not wired up yet.
export default function SponsorHeader({ title, onMenuClick }: SponsorHeaderProps) {
  const account = useSponsorAccount();
  const cartCount = useSponsorCart().lines.length;

  async function signOut() {
    clearFanhubSession();
    await fetch(routes.api.proxyAuthSignout, { method: "POST" });
    // Full-page navigation so nothing of the sponsor session stays in memory.
    window.location.replace(routes.ui.signIn);
  }

  return (
    // Sized like the admin header: 80px tall, 40px side padding, 28px title, 24px icons, 48px avatar. On phones
    // a 20px title (18px on the smallest), 20px icons and a 36px avatar, also like the admin header.
    <header className="h-20 flex gap-4 max-sm:gap-2 items-center justify-between px-4 lg:px-10 border-b border-[#1c1c1c] shrink-0">
      <div className="min-w-0 flex items-center gap-3 max-sm:gap-1">
        <Button
          size="icon"
          icon={<Menu className="w-6 h-6" />}
          aria-label="Open menu"
          onClick={onMenuClick}
          className="lg:hidden size-8 max-sm:-ml-1 shrink-0 bg-transparent backdrop-blur-none"
        />
        <h1 className="font-display font-black text-xl max-[359px]:text-lg max-sm:leading-[22px] max-[22.4375rem]:leading-5 max-sm:line-clamp-2 lg:text-[28px] uppercase tracking-wide">{title}</h1>
      </div>
      <div className="shrink-0 flex items-center gap-6 max-sm:gap-3">
        <Link
          href={routes.ui.sponsor.cart}
          aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          className="relative size-6 flex items-center justify-center text-white"
        >
          <ShoppingCart className="size-6 max-sm:size-5" strokeWidth={1.5} />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#6a4be6] text-[11px] font-bold leading-[18px] text-center">
              {cartCount}
            </span>
          )}
        </Link>
        <Button
          size="icon"
          icon={<Image src="/icons/icon-sponsor-messages.svg" alt="" width={24} height={24} className="max-sm:size-5" />}
          aria-label="Messages"
          className="size-6 rounded-none bg-transparent backdrop-blur-none"
        />
        <Button
          size="icon"
          icon={<Image src="/icons/icon-sponsor-bell.svg" alt="" width={24} height={24} className="max-sm:size-5" />}
          aria-label="Notifications"
          className="relative size-6 rounded-none bg-transparent backdrop-blur-none"
        >
          <span className="absolute top-0 right-0 size-2 rounded-full bg-[#ff4d4d]" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-semibold uppercase truncate max-w-[160px]">{account?.displayName ?? "Sponsor"}</span>
            {/* The brand once /me has answered ("No brand yet" without one), the email before. */}
            <span className="text-xs text-[#a8a8a8] truncate max-w-[160px]">
              {account?.brandName ?? (account && "brand" in account ? "No brand yet" : (account?.email ?? ""))}
            </span>
          </div>
          {/* The avatar (the brand logo, else the initials) opens the account menu (Sign out). Logos sit on
              white: most are made for it, and a dark one would vanish on the dark header. */}
          <RowActionsMenu
            ariaLabel="Account menu"
            className={cn(
              "size-12 max-sm:size-9 p-0 shrink-0 rounded-full overflow-hidden outline-0 border-2 border-[#444] bg-transparent font-display font-bold text-lg",
              account?.logoUrl && "bg-white"
            )}
            trigger={
              account?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- signed S3 link to the sponsor's logo
                <img src={account.logoUrl} alt="" className="size-full object-contain p-1.5" />
              ) : (
                (account?.initials ?? "S")
              )
            }
            items={[{ label: "Sign out", onSelect: signOut, variant: "destructive" }]}
          />
        </div>
      </div>
    </header>
  );
}
