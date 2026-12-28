import Image from "next/image";
import { cn } from "@/utils/cn";

interface SponsorLogoProps {
  name: string;
  // The sponsor's logo (its main one); null shows the brand's initials instead.
  src: string | null | undefined;
  // The logo is the whole 72×40 tile already (Figma's sample logos), drawn as it is.
  wholeTile?: boolean;
  className?: string;
}

// "Bayou Subs" → "BS".
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// Figma "Sponsor logo" (1507:15343): the brand's logo on a white 72×40 tile with 8px corners, the logo 6px in from
// the edges (as Figma's sample wordmarks sit). A sponsor without a logo gets its initials in navy.
export default function SponsorLogo({ name, src, wholeTile = false, className }: SponsorLogoProps) {
  if (src && wholeTile) {
    return <Image src={src} alt={name} width={72} height={40} unoptimized className={cn("shrink-0 w-[72px] h-10", className)} />;
  }
  return (
    <span className={cn("relative shrink-0 w-[72px] h-10 rounded-[8px] bg-white flex items-center justify-center overflow-hidden", className)}>
      {src ? (
        <Image src={src} alt={name} width={60} height={28} unoptimized className="w-[60px] h-7 object-contain" />
      ) : (
        <span aria-hidden className="text-sm font-semibold leading-5 text-midnight-navy">
          {initials(name)}
        </span>
      )}
    </span>
  );
}
