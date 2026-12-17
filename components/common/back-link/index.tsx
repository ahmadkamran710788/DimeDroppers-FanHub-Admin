import Image from "next/image";
import Link from "next/link";
import { cn } from "@/utils/cn";

interface BackLinkProps {
  href: string;
  // E.g. "Back to Schedule".
  label: string;
  className?: string;
}

// Figma "Back link": a 24px arrow, 12px gap, Inter Medium 16/24 in white, above a page title.
export default function BackLink({ href, label, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn("self-start flex items-center gap-3 text-base font-medium leading-6 text-white hover:opacity-80 transition-opacity", className)}
    >
      <Image src="/icons/icon-arrow-back.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
      {label}
    </Link>
  );
}
