import Image from "next/image";

// Duplicate game's "Banner · Copied": 12% white with a 40% white 1px border. Figma's border sits inside the
// 16px padding, so the padding here is 15px plus the border (80px tall).
export default function CopiedBanner() {
  return (
    <div className="w-full overflow-hidden rounded-[8px] border border-white/40 bg-white/[0.12] p-[15px] flex items-center gap-4">
      <Image src="/icons/icon-info-banner.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <p className="text-base font-semibold leading-6 text-white">All details are copied from the original game</p>
        <p className="text-sm leading-5 text-white/75">
          Check the date, start time and home / away before you create it. The original game stays unchanged.
        </p>
      </div>
    </div>
  );
}
