import Image from "next/image";
import { cn } from "@/utils/cn";
import type { MerchantOrg } from "@/utils/types/merchant-program";

interface OrgShieldProps {
  org: Pick<MerchantOrg, "initials" | "color" | "trim" | "logoUrl">;
  className?: string;
}

// An organization's logo, or the design's shield in its colors with its initials.
export default function OrgShield({ org, className }: OrgShieldProps) {
  if (org.logoUrl) {
    return (
      <Image
        src={org.logoUrl}
        alt=""
        width={40}
        height={46}
        unoptimized
        className={cn("w-10 h-[46px] flex-none object-contain", className)}
      />
    );
  }
  return (
    <svg viewBox="0 0 48 56" aria-hidden="true" className={cn("w-10 h-[46px] flex-none", className)}>
      <path d="M24 2L44 8v18c0 14-9 23-20 28C13 49 4 40 4 26V8z" fill={org.color} stroke={org.trim} strokeWidth={2.5} />
      <text x="24" y="34" textAnchor="middle" fontSize={17} fontWeight={800} fill="#fff" className="font-display">
        {org.initials}
      </text>
    </svg>
  );
}
