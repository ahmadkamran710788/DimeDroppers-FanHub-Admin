"use client";

import { cn } from "@/utils/cn";
import Image from "next/image";
import Link from "next/link";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// The sidebar every role shares (redesign "Sidebar"): logo, then the nav groups, inline on desktop and a
// drawer on mobile. Each role passes its own logo and sections.
// Icons are SVG paths (drawn in the item's colour through a mask, so one file serves both states), or a
// lucide icon at 22px where the design has no SVG.
export interface NavLink {
  icon: string | ReactNode;
  label: string;
  href: string;
  // Small gradient pill after the label, e.g. "NEW" or a count.
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavLink[];
  // false: a plain title with no chevron that can't be closed (Figma "Static"). Default true.
  collapsible?: boolean;
  // Starts closed (unless it holds the open page), e.g. Business.
  defaultCollapsed?: boolean;
  // Shown on the group's title while it is closed, e.g. "NEW" for a new page inside.
  badge?: string;
}

// The Figma gradient pills (the angles are the design's own for these sizes).
const ITEM_BADGE: CSSProperties = {
  backgroundImage: "linear-gradient(232.36537643668194deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
};
const GROUP_BADGE: CSSProperties = {
  backgroundImage: "linear-gradient(204.24270773463707deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
};
const ACTIVE_ITEM: CSSProperties = {
  backgroundImage: "linear-gradient(197.3151750903411deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
};

const isActive = (pathname: string, href: string) => href !== "#" && pathname.startsWith(href);

function NavIcon({ icon }: { icon: NavLink["icon"] }) {
  if (typeof icon !== "string") {
    return <span className="size-[22px] shrink-0 flex items-center justify-center [&>svg]:size-[22px]">{icon}</span>;
  }
  // The SVG's shape in the current text colour: #A8A8B3 normally, white when active.
  return (
    <span
      aria-hidden
      className="size-[22px] shrink-0 bg-current"
      style={{ maskImage: `url(${icon})`, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
    />
  );
}

// Redesign "Nav item": 48px, 16px in, the 22px icon, then the label; the open page gets the gradient.
function NavItem({ icon, label, href, badge, active }: NavLink & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      style={active ? ACTIVE_ITEM : undefined}
      className={cn(
        "group flex items-center gap-2 h-12 px-4 rounded-[10px] transition-colors",
        active ? "text-white" : "text-[#a8a8b3] hover:bg-white/5"
      )}
    >
      <NavIcon icon={icon} />
      <span
        className={cn(
          // 1.21 is Figma's "auto" line height for Inter (19.36px), so a two-line label is 38px tall as designed;
          // the browser's own "normal" for the web Inter is 20px.
          "flex-1 min-w-0 text-base font-medium leading-[1.21]",
          active ? "text-white" : "text-[#c9c9d1] group-hover:text-white"
        )}
      >
        {label}
      </span>
      {badge && (
        <span
          style={ITEM_BADGE}
          className="shrink-0 px-2 py-1 rounded-[99px] text-[13px] font-bold leading-[normal] text-white whitespace-nowrap"
        >
          {badge}
        </span>
      )}
    </Link>
  );
}

// Redesign "Nav group header": the muted uppercase title, with a chevron when the group opens and closes.
function NavGroup({ section, pathname }: { section: NavSection; pathname: string }) {
  const listId = useId();
  const collapsible = section.collapsible !== false;
  const holdsOpenPage = section.items.some((item) => isActive(pathname, item.href));
  // The user's own choice wins; until then a group starts as designed, opened if the page is inside it.
  const [userClosed, setUserClosed] = useState<boolean | null>(null);
  const closed = collapsible && (userClosed ?? (!!section.defaultCollapsed && !holdsOpenPage));

  const title = (
    <span className="flex-1 min-w-0 text-left text-[13px] font-semibold leading-[normal] tracking-[0.78px] uppercase text-[#8a8a94]">
      {section.title}
    </span>
  );

  return (
    <div className={cn("flex flex-col", !closed && "gap-1")}>
      {collapsible ? (
        // A group's title row, not an action button: it only shows or hides the links under it.
        <button
          type="button"
          aria-expanded={!closed}
          aria-controls={listId}
          onClick={() => setUserClosed(!closed)}
          className="flex items-center gap-2 h-10 px-4 rounded-[8px] w-full"
        >
          {title}
          {closed && section.badge && (
            <span
              style={GROUP_BADGE}
              className="shrink-0 px-2 rounded-[99px] text-xs font-bold leading-[normal] text-white whitespace-nowrap"
            >
              {section.badge}
            </span>
          )}
          <Image
            src={closed ? "/icons/nav/chevron-right.svg" : "/icons/nav/chevron-down.svg"}
            alt=""
            width={16}
            height={16}
            className="shrink-0"
          />
        </button>
      ) : (
        <div className="flex items-center gap-2 h-10 px-4 rounded-[8px]">{title}</div>
      )}
      {!closed && (
        <div id={listId} className="flex flex-col gap-1">
          {section.items.map((item) => (
            <NavItem key={item.label} {...item} active={isActive(pathname, item.href)} />
          ))}
        </div>
      )}
    </div>
  );
}

interface SidebarFrameProps {
  logo: ReactNode;
  sections: NavSection[];
  open: boolean;
  onClose: () => void;
}

export default function SidebarFrame({ logo, sections, open, onClose }: SidebarFrameProps) {
  const pathname = usePathname();

  const sidebarContent = (
    <aside
      className={cn(
        // The right border is part of the 240px, so the nav is 207px wide, as in Figma.
        "flex flex-col gap-8 w-[240px] shrink-0 h-screen overflow-y-auto px-4 py-6",
        // Still scrolls, but the scrollbar would take 15–23px from the 207px nav (Figma has none).
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "bg-[#000000d9] border-r border-[#ffffff0f]",
        // The blur is only for the mobile drawer over the page; inline on desktop it would change nothing you
        // could see but make every hover repaint redo it.
        "backdrop-blur-[48px] lg:backdrop-blur-none"
      )}
    >
      {/* shrink-0: the aside is a flex column, which would otherwise squeeze the logo. */}
      <div className="shrink-0 flex">{logo}</div>

      <nav className="flex flex-col gap-4">
        {sections.map((section) => (
          <NavGroup key={section.title} section={section} pathname={pathname} />
        ))}
      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop: always visible inline */}
      <div className="hidden lg:flex">{sidebarContent}</div>

      {/* Mobile: overlay drawer */}
      <div className="lg:hidden">
        {open && <div className="fixed inset-0 z-30 bg-black/50" onClick={onClose} />}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-40 transform transition-transform duration-300",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </div>
      </div>
    </>
  );
}
