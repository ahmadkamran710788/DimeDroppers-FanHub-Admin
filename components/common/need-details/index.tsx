import { cn } from "@/utils/cn";
import { needDetailValue } from "@/utils/needs";
import type { NeedDetail } from "@/utils/types/needs";

interface NeedDetailsProps {
  // Missing from an older API.
  details: NeedDetail[] | undefined;
  className?: string;
}

// What the organisation filled in about a need's subcategory, as sponsors see it ("Kit use: Home and away
// games"). Only filled MATCH details: the FULFILL ones are private to the organisation, and the API doesn't
// send them to sponsors either. Nothing at all when there are none.
export default function NeedDetails({ details, className }: NeedDetailsProps) {
  const shown = (details ?? []).filter((d) => d.group === "MATCH" && d.value !== null);
  if (shown.length === 0) return null;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-[11px] font-semibold uppercase tracking-[1px] text-white/60">Details</span>
      <dl className="flex flex-col gap-1.5 text-sm leading-[1.5]">
        {shown.map((d) => (
          <div key={d.key} className="min-w-0 break-words">
            <dt className="inline text-white/60">{d.label}: </dt>
            <dd className="inline text-white/85">{needDetailValue(d)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
