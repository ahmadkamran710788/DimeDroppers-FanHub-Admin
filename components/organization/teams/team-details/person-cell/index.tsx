const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// Figma's first column in every Team detail table: the initials on a 40px 12% white circle with a faint bottom
// edge (Inter Semi Bold 14), then the name (Semi Bold 12/18) over a 40% line (12/19), 8px after it. The line is
// the email for staff and followers, the grade for players ("—" when there is none).
export default function PersonCell({ name, subtitle }: { name: string; subtitle?: string | null }) {
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2">
      <span className="size-10 shrink-0 rounded-full bg-[#ffffff1f] shadow-[inset_0px_-1px_0px_0px_#ffffff33] flex items-center justify-center text-sm font-semibold leading-[normal] text-white">
        {initials(name)}
      </span>
      {/* 41px of text in Figma's 73px row (bottom rule included): it runs 1px into the padding. */}
      <div className="flex-1 min-w-0 -mb-px flex flex-col gap-1 text-xs text-white">
        <span className="font-semibold leading-[18px] truncate">{name}</span>
        <span className="leading-[19px] opacity-40 truncate">{subtitle || "—"}</span>
      </div>
    </div>
  );
}
