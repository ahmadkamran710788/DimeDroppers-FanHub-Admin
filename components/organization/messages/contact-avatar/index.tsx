import Image from "next/image";
import { Users } from "lucide-react";
import { cn } from "@/utils/cn";
import { stableSignedUrl } from "@/utils/stable-signed-url";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

interface ContactAvatarProps {
  name: string;
  src?: string | null;
  // A group chat: a people icon instead of a photo or initials.
  group?: boolean;
  // Extra utilities, e.g. the requests table's 12% fill with a bottom rule.
  className?: string;
}

// 40px round avatar: the member's photo, or their initials when there is none.
export default function ContactAvatar({ name, src, group = false, className }: ContactAvatarProps) {
  if (group) {
    return (
      <span className={cn("size-10 shrink-0 rounded-full bg-white/15 flex items-center justify-center text-white", className)}>
        <Users className="size-5" strokeWidth={2} />
      </span>
    );
  }
  if (src) {
    return (
      <Image
        // The conversations poll signs every avatar afresh; the kept link stops the browser downloading it again.
        src={stableSignedUrl(src)}
        alt=""
        width={40}
        height={40}
        // Fan avatars are presigned S3 URLs, and no remote image host is configured.
        unoptimized={src.startsWith("http")}
        className={cn("size-10 shrink-0 rounded-full object-cover bg-white/10", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "size-10 shrink-0 rounded-full bg-white/15 flex items-center justify-center text-sm font-semibold text-white",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
