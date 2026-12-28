import Image from "next/image";

interface CopiedBannerProps {
  // E.g. "All details are copied from the original game".
  title: string;
  // What to check before saving the copy.
  description: string;
}

// Duplicate game's "Banner · Copied" (also on Duplicate team): 12% white with a 40% white 1px border round the
// 16px padding (82px tall).
export default function CopiedBanner({ title, description }: CopiedBannerProps) {
  return (
    <div className="w-full overflow-hidden rounded-[8px] border border-white/40 bg-white/[0.12] p-4 flex items-center gap-4">
      <Image src="/icons/icon-info-banner.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <p className="text-base font-semibold leading-6 text-white">{title}</p>
        <p className="text-sm leading-5 text-white/75">{description}</p>
      </div>
    </div>
  );
}
