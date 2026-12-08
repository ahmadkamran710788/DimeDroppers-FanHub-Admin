"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/utils/cn";

interface LogoMarkProps {
  // A signed logo link, when there is one.
  logoUrl: string | null;
  // Its initials stand in when there is no logo.
  name: string | null;
  size?: number;
  className?: string;
}

const initialsOf = (name: string | null) =>
  (name ?? "?")
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

// A school's or a merchant's round logo in the Affiliate Program lists, or its initials (also when the logo link
// doesn't load, e.g. a missing file).
export default function LogoMark({ logoUrl, name, size = 44, className }: LogoMarkProps) {
  const [failed, setFailed] = useState<string | null>(null);
  if (logoUrl && logoUrl !== failed)
    return (
      <Image
        src={logoUrl}
        alt=""
        width={size}
        height={size}
        // A presigned S3 link, with no configured image host.
        unoptimized
        onError={() => setFailed(logoUrl)}
        className={cn("shrink-0 rounded-full object-cover bg-white", className)}
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-full bg-[#2a2148] text-[#d9ccff] font-bold flex items-center justify-center",
        className
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initialsOf(name)}
    </span>
  );
}
