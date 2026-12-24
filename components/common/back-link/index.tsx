import Image from "next/image";
import Link from "next/link";
import { cn } from "@/utils/cn";

// A link to `href`, or a button that runs `onClick` (going back inside the same page, e.g. from an asset's detail to
// the Physical Assets tab).
type BackLinkProps = {
  // E.g. "Back to Schedule".
  label: string;
  className?: string;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

// Figma "Back link": a 24px arrow, 12px gap, Inter Medium 16/24 in white, above a page title.
export default function BackLink({ href, onClick, label, className }: BackLinkProps) {
  const cls = cn(
    "self-start flex items-center gap-3 text-base font-medium leading-6 text-white hover:opacity-80 transition-opacity",
    onClick && "cursor-pointer",
    className
  );
  const content = (
    <>
      <Image src="/icons/icon-arrow-back.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
      {label}
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {content}
      </button>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}
