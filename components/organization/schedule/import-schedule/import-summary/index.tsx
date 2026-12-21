import Image from "next/image";
import { FileText } from "lucide-react";
import SectionCard from "@/components/common/section-card";
import SummaryTile from "@/components/common/summary-tile";
import type { IcsSourceId } from "@/components/organization/schedule/import-schedule/data";
import {
  summaryValues,
  type ImportSummaryData,
  type SummarySource,
} from "@/components/organization/schedule/import-schedule/summary-data";

interface ImportSummaryProps {
  // Null until a file or link has been read: every value shows "—".
  data: ImportSummaryData | null;
}

// A Figma 40px summary icon in the tile's dark circle.
const icon = (src: string) => <Image src={src} alt="" width={40} height={40} className="size-10" />;

// The source's logo for Schedule Source, filling the 64px circle (Figma: the logo on #231f20 with a white/50
// border). SportsEngine's is the design's own crop.
const SOURCE_LOGO: Record<IcsSourceId, { src: string; width: number; height: number }> = {
  sportsengine: { src: "/images/platforms/summary-schedule-source.png", width: 91, height: 64 },
  teamsnap: { src: "/images/platforms/platform-teamsnap-v2.png", width: 64, height: 64 },
  gamechanger: { src: "/images/platforms/platform-gamechanger.svg", width: 64, height: 64 },
  leagueapps: { src: "/images/platforms/platform-leagueapps.png", width: 64, height: 64 },
  exposure: { src: "/images/platforms/platform-exposure.png", width: 64, height: 64 },
};

function SourceIcon({ source }: { source: SummarySource | null }) {
  if (!source || source.logo === "file") {
    // An uploaded file (or nothing yet) has no platform logo.
    return <FileText className="size-10 text-white" strokeWidth={1.8} aria-hidden />;
  }
  const logo = SOURCE_LOGO[source.logo];
  return (
    <span className="relative size-16 shrink-0 overflow-hidden rounded-full border-[1.333px] border-white/50 bg-[#231f20]">
      <Image
        src={logo.src}
        alt=""
        width={logo.width}
        height={logo.height}
        className="absolute left-[calc(50%+0.5px)] top-1/2 h-16 w-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
      />
    </span>
  );
}

// Figma "Import summary" (right column): what was found in the file or calendar the organisation brought in.
export default function ImportSummary({ data }: ImportSummaryProps) {
  const values = summaryValues(data);
  return (
    <SectionCard
      title="Import summary"
      description="Here’s what we found from your schedule."
      className="bg-white/[0.08]"
      relaxed
    >
      <SummaryTile
        icon={icon("/icons/icon-database.svg")}
        label="Data Quality Score"
        value={values.quality.text}
        percent={values.quality.percent}
      />
      <SummaryTile icon={<SourceIcon source={data?.source ?? null} />} label="Schedule Source" value={values.source} />
      <SummaryTile icon={icon("/icons/icon-dribbble-lg.svg")} label="Sport Detected" value={values.sport} />
      <SummaryTile icon={icon("/icons/icon-calendar-days-lg.svg")} label="Season Detected" value={values.season} />
      <SummaryTile icon={icon("/icons/icon-calendar-event-lg.svg")} label="Total Games" value={values.totalGames} />
      <SummaryTile icon={icon("/icons/icon-calendar-week-lg.svg")} label="Date range" value={values.dateRange} />
      <SummaryTile icon={icon("/icons/icon-map-pin-lg.svg")} label="Locations" value={values.locations} />
      <SummaryTile icon={icon("/icons/icon-refresh-ccw-lg.svg")} label="Sync Type" value={values.syncType} />
    </SectionCard>
  );
}
