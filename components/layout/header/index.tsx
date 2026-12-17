"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { LogOut, Menu } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { clearFanhubSession } from "@/utils/auth/session";
import { useAuth } from "@/context/auth";
import ProfileAvatar from "@/components/common/profile-avatar";
import { useSetup } from "@/context/setup";

interface HeaderProps {
  className?: string;
  title?: string;
  onMenuClick?: () => void;
}

export default function Header({ className, title = "Setup Wizard", onMenuClick }: HeaderProps) {
  const { org, clearAuth } = useAuth();
  // The organisation's logo on the avatar (the user icon until it loads, or when it has none).
  const { savedSchool } = useSetup();
  const [open, setOpen] = useState(false);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  // Recalculate position whenever the dropdown opens
  useEffect(() => {
    if (!open || !avatarRef.current) return;
    const rect = avatarRef.current.getBoundingClientRect();
    setDropdownStyle({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right,
    });
  }, [open]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        avatarRef.current && !avatarRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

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

  const dropdown = open
    ? createPortal(
        <div
          ref={dropdownRef}
          role="menu"
          className="fixed min-w-[200px] rounded-[8px] py-1"
          style={{
            top: dropdownStyle.top,
            right: dropdownStyle.right,
            zIndex: 9999,
            background: "rgba(11,28,45,0.92)",
            backdropFilter: "blur(48px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)",
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-150"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign out
          </button>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <header
        className={cn(
          // Redesign "Topbar": 80px with its 1px bottom border, 40px in, 24px between the parts.
          // z-20 keeps header tooltips above the page content (main is z-10).
          "relative z-20 h-20 flex items-center gap-6 px-4 lg:px-10 shrink-0",
          "bg-[#00000099] border-b border-[#ffffff0f]",
          className
        )}
      >
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden w-8 h-8 shrink-0 flex items-center justify-center text-white"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
        <h1 className="flex-1 min-w-0 truncate font-display font-extrabold text-xl lg:text-[28px] lg:leading-9 uppercase text-white">
          {title}
        </h1>

        <Link
          href={routes.ui.fanhubAi}
          className="hidden sm:inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-[99px] border border-[#ff34bf] bg-[#ffffff0f] text-base font-semibold leading-6 text-white"
        >
          <Image src="/icons/icon-sparkles.svg" alt="" width={20} height={20} className="shrink-0" />
          Ask FanHub AI
        </Link>

        {/* Nothing sends notifications yet, so the design's unread dot isn't shown. */}
        <button
          type="button"
          className="relative size-10 shrink-0 rounded-full bg-[#ffffff0f]"
          aria-label="Notifications"
        >
          <Image src="/icons/icon-bell-redesign.svg" alt="" width={24} height={24} className="absolute left-2 top-[8.5px]" />
        </button>

        {/* Org info + avatar toggle */}
        <div className="flex shrink-0 items-center gap-4">
          {org && (
            <div className="hidden sm:flex w-[200px] flex-col items-end text-right">
              <span className="w-full truncate text-base font-semibold leading-6 text-white">{org.name}</span>
              <span className="w-full truncate text-xs leading-[19px] text-[#a8a8b2]">{org.email}</span>
            </div>
          )}
          <button
            ref={avatarRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-full shrink-0 focus:outline-none"
          >
            <ProfileAvatar logoUrl={savedSchool?.logoUrl} />
          </button>
        </div>
      </header>

      {dropdown}
    </>
  );
}
