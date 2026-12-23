"use client";

import Image from "next/image";
import { useSetup } from "@/context/setup";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";

interface TeamCrestProps {
  // The team's own logo; else the organization's, else the neutral crest.
  logoUrl?: string | null;
}

// Figma's 40px team crest in the Teams table: a 39.83px glass circle (15% white; Figma's 9.96px blur is left out, one per row made scrolling stutter) with a 1.245px
// 50% white ring and a faint bottom edge, the logo 27.31x28.71 in the middle, 1.91px low.
export default function TeamCrest({ logoUrl }: TeamCrestProps) {
  const { savedSchool } = useSetup();
  const src = logoUrl || savedSchool?.logoUrl || FALLBACK_CREST;
  return (
    <span className="relative size-10 shrink-0 overflow-hidden">
      <span className="absolute left-0 top-0 size-[39.833px] overflow-hidden rounded-full border-[1.245px] border-[#ffffff80] bg-[#ffffff26] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
        <Image
          src={src}
          alt=""
          width={28}
          height={29}
          // An uploaded logo is a remote (signed) link with no configured image host.
          unoptimized={src.startsWith("http")}
          className="absolute left-[calc(50%-0.04px)] top-[calc(50%+1.91px)] -translate-1/2 w-[27.31px] h-[28.709px] max-w-none object-cover"
        />
      </span>
    </span>
  );
}
