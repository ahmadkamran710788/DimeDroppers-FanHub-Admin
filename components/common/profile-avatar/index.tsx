import { User } from "lucide-react";
import { cn } from "@/utils/cn";

interface ProfileAvatarProps {
  logoUrl?: string | null;
  className?: string;
  // Size and place of the logo inside the circle (default 32x34, centred), e.g. the Profile page's 64px
  // "Team logo", where it is 46x48 and 2px below the middle.
  imageClassName?: string;
  // Without a logo: these initials (Figma "Initials", e.g. "TL") instead of the user icon.
  initials?: string;
}

// The round 40px profile picture in the header (redesign "Avatar + hint"): the logo on white, fitted in the
// middle (32x34); else the initials in Inter Semi Bold 16 on 12% white; else the plain user icon.
export default function ProfileAvatar({ logoUrl, className, imageClassName, initials }: ProfileAvatarProps) {
  return (
    <span
      className={cn(
        "size-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center",
        // A logo sits on white: most are made for it, and a dark one would vanish on the dark background.
        logoUrl ? "bg-white" : initials ? "bg-[#ffffff1f]" : "bg-white/10",
        className
      )}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- signed S3 link
        <img src={logoUrl} alt="" className={cn("w-[32.224px] h-[33.875px] object-contain", imageClassName)} />
      ) : initials ? (
        <span className="text-base font-semibold leading-6 text-white uppercase whitespace-nowrap">{initials}</span>
      ) : (
        <User className="w-6 h-6 text-white/60" aria-hidden />
      )}
    </span>
  );
}
