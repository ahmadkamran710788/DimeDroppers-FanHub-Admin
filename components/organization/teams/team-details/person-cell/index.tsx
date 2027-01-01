"use client";

import Image from "next/image";
import { Fragment, useState } from "react";
import { cn } from "@/utils/cn";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// In a table without the room for one line (GenericTable's "stacked"), names and emails wrap.
const WRAP = "@max-[980px]:whitespace-normal @max-[980px]:wrap-anywhere";

// Lets an email that wraps break after its "@", rather than inside a word.
const breakable = (text: string) =>
  text.split(/(?<=@)/).map((part, i) => (
    <Fragment key={i}>
      {/* Hidden where the line is cut to one: a <wbr> breaks even a nowrap line. */}
      {i > 0 && <wbr className="hidden @max-[980px]:inline" />}
      {part}
    </Fragment>
  ));

interface PersonCellProps {
  name: string;
  subtitle?: string | null;
  // "md": the tournament team tables' (Semi Bold 12/18 over a 40% 12/19 line, initials Semi Bold 14). "lg": the
  // school Team detail tables' (Figma 3.4–3.6: Medium 16/24 over a 70% 14/19 line, initials Medium 14/16).
  size?: "md" | "lg";
  // Their Fan Hub profile picture (the API's fan.avatarUrl, or a player's photo); the initials without one.
  avatarUrl?: string | null;
}

// Figma's first column in every Team detail table: the initials on a 40px 12% white circle with a faint bottom
// edge, then the name over a faded line, 8px after it. The line is the email for staff and followers, the
// grade for players ("—" when there is none). With a profile picture, it fills the circle instead of the initials.
export default function PersonCell({ name, subtitle, size = "md", avatarUrl }: PersonCellProps) {
  const lg = size === "lg";
  // A picture that fails to load (deleted, expired link) falls back to the initials.
  const [failed, setFailed] = useState<string | null>(null);
  const picture = avatarUrl && failed !== avatarUrl ? avatarUrl : null;
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2">
      <span
        className={cn(
          "relative size-10 shrink-0 overflow-hidden rounded-full bg-[#ffffff1f] shadow-[inset_0px_-1px_0px_0px_#ffffff33] flex items-center justify-center text-white",
          lg ? "text-sm font-medium leading-4" : "text-sm font-semibold leading-[normal]"
        )}
      >
        {picture ? (
          <Image
            src={picture}
            alt=""
            fill
            sizes="40px"
            // Signed media links: served as they are.
            unoptimized
            className="object-cover"
            onError={() => setFailed(picture)}
          />
        ) : (
          initials(name)
        )}
      </span>
      {/* md: 41px of text in Figma's 73px row (bottom rule included), so it runs 1px into the padding. lg: 47px in
          the 80px row. */}
      <div className={cn("flex-1 min-w-0 flex flex-col gap-1 text-white", !lg && "-mb-px")}>
        <span className={cn("truncate", WRAP, lg ? "text-base font-medium leading-6" : "text-xs font-semibold leading-[18px]")}>{name}</span>
        <span className={cn("truncate", WRAP, lg ? "text-sm opacity-70" : "text-xs opacity-40", "leading-[19px]")}>{subtitle ? breakable(subtitle) : "—"}</span>
      </div>
    </div>
  );
}
