"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import InfoCard from "@/components/common/info-card";
import SchedulePreviewModal, { type ScrapedSchool } from "@/components/common/schedule-preview-modal";
import WizardFooter from "@/components/common/wizard-footer";
import ConnectorsCard from "@/components/organization/schedule/import-schedule/connectors-card";
import {
  ICS_ROWS,
  ICS_SOURCES,
  isValidIcsUrl,
  UPLOAD_EXTENSIONS,
  type IcsSourceId,
  type ImportVariant,
} from "@/components/organization/schedule/import-schedule/data";
import ExposureCard from "@/components/organization/schedule/import-schedule/exposure-card";
import IcsCard, { type IcsRow } from "@/components/organization/schedule/import-schedule/ics-card";
import ImportSummary from "@/components/organization/schedule/import-schedule/import-summary";
import {
  summaryFromFile,
  type ImportSummaryData,
  type ParsedEvent,
} from "@/components/organization/schedule/import-schedule/summary-data";
import UploadCard from "@/components/organization/schedule/import-schedule/upload-card";
import { useExposureSync } from "@/components/organization/schedule/import-schedule/use-exposure-sync";
import { backendFetch } from "@/utils/api-call";
import { SCHOOL_ID_KEY } from "@/utils/auth/session";
import { routes } from "@/utils/routes";
import type { ScheduleCsvRowError, ScheduleImportResult } from "@/utils/types/schedule";

// A calendar feed read by Connect, waiting for the footer's Import.
interface PendingFeed {
  key: string;
  sourceId: IcsSourceId;
  url: string;
  events: ParsedEvent[];
}

// An event in an ICS preview response (`data[].events[]`); only what the summary reads.
interface IcsPreviewEvent {
  title?: string | null;
  start?: string | null;
  startDate?: string | null;
  location?: string | null;
}

function eventsFromPreview(json: unknown): ParsedEvent[] {
  const data = (json as { data?: unknown } | null)?.data;
  const groups = (Array.isArray(data) ? data : data ? [data] : []) as { events?: unknown }[];
  return groups
    .flatMap((g) => (Array.isArray(g?.events) ? (g.events as IcsPreviewEvent[]) : []))
    .map((e) => ({ title: e.title ?? null, start: e.start ?? e.startDate ?? null, location: e.location ?? null }));
}

// The link fields an organisation type starts with: one per platform (League, Tournament), one with a platform
// picker (Club team), none (School).
function initialRows(variant: ImportVariant): IcsRow[] {
  if (variant === "club-team") return [{ key: "club", sourceId: "gamechanger", url: "" }];
  return (ICS_ROWS[variant] ?? []).map((sourceId) => ({ key: sourceId, sourceId, url: "" }));
}

const games = (n: number) => `${n} ${n === 1 ? "game" : "games"}`;
// Button labels are title case, as in Figma ("Import 32 Games").
const Games = (n: number) => `${n} ${n === 1 ? "Game" : "Games"}`;

const NO_SCHOOL = "Your organization couldn't be found. Please reload the page.";

/**
 * Import schedule body (Figma 2.5a–d): the import cards for the organisation's type, the Tip and Import summary
 * on the right, and the footer with Cancel and Import. A file upload is read and saved by the backend straight
 * away; a calendar link is read on Connect and imported by the footer's Import.
 */
export default function ImportScheduleContent({ variant }: { variant: ImportVariant }) {
  const router = useRouter();
  const exposureSync = useExposureSync(variant === "tournament");
  const backToSchedule = () => router.push(routes.ui.schedule);

  // Upload your file → the scrape endpoint, which reads the file and saves its games.
  const [uploadKey, setUploadKey] = useState(0);
  const [reading, setReading] = useState(false);
  const [uploaded, setUploaded] = useState<ScrapedSchool | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  // The last CSV's bad rows (nothing of it was saved).
  const [rowErrors, setRowErrors] = useState<string[]>([]);
  // Each upload's number, so a file removed while it's still being read doesn't come back.
  const uploadRun = useRef(0);

  // Calendar links (.ics).
  const [icsRows, setIcsRows] = useState<IcsRow[]>(() => initialRows(variant));
  const [icsConnecting, setIcsConnecting] = useState(false);
  const [pending, setPending] = useState<PendingFeed[]>([]);
  const [importing, setImporting] = useState(false);
  // Which source the summary describes when there are both (Club team): the one read last.
  const [lastRead, setLastRead] = useState<"file" | "ics" | null>(null);

  const resetUpload = () => setUploadKey((k) => k + 1);

  const handleFile = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!UPLOAD_EXTENSIONS.includes(ext as (typeof UPLOAD_EXTENSIONS)[number])) {
      toast.error("Upload a CSV, PDF, JPG or PNG file.");
      resetUpload();
      return;
    }
    const schoolId = sessionStorage.getItem(SCHOOL_ID_KEY);
    if (!schoolId) {
      toast.error(NO_SCHOOL);
      resetUpload();
      return;
    }

    const run = ++uploadRun.current;
    setReading(true);
    setRowErrors([]);
    try {
      const body = new FormData();
      body.append("file", file);
      // Multipart: no Content-Type header, so fetch sets the boundary itself.
      const res = await backendFetch(routes.api.scrapeMaxpreps(schoolId), { method: "POST", body });
      const json = await res.json().catch(() => null);
      if (run !== uploadRun.current) return;
      if (!res.ok) {
        toast.error(json?.message || "Couldn't read that schedule. Please try again.");
        // A CSV with bad rows: list every one under the dropzone, not just the first.
        const errors = (Array.isArray(json?.errors) ? json.errors : []) as ScheduleCsvRowError[];
        setRowErrors(errors.map((e) => e.message).filter(Boolean));
        resetUpload();
        return;
      }
      const result = (json?.data?.[0] ?? null) as (Omit<ScheduleImportResult, "school"> & { school?: ScrapedSchool }) | null;
      const school = result?.school ?? null;
      if (!school) {
        toast.error("No schedule could be extracted from that file.");
        resetUpload();
        return;
      }
      setUploaded(school);
      setLastRead("file");
      // "12 games added, 1 already on the schedule."
      toast.success(
        typeof result?.added === "number"
          ? `${games(result.added)} added${result.skipped > 0 ? `, ${result.skipped} already on the schedule` : ""}.`
          : json?.message || "Schedule imported."
      );
    } catch {
      if (run !== uploadRun.current) return;
      toast.error("Something went wrong. Please try again.");
      resetUpload();
    } finally {
      if (run === uploadRun.current) setReading(false);
    }
  };

  // The trash on the uploaded file: forgets it here (its games stay saved).
  const clearUpload = () => {
    uploadRun.current += 1;
    setReading(false);
    setUploaded(null);
    setRowErrors([]);
  };

  // Editing a link drops what Connect read from it.
  const editRow = (key: string, patch: Partial<IcsRow>) => {
    setIcsRows((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setPending((feeds) => feeds.filter((f) => f.key !== key));
  };

  // Connect: read each filled link's feed (validated upstream) and count its games. Nothing is imported until
  // the footer's Import.
  const handleIcsConnect = async () => {
    const filled = icsRows.filter((r) => r.url.trim().length > 0);
    if (filled.length === 0) {
      toast.error("Enter a calendar link to connect.");
      return;
    }
    const invalid = filled.find((r) => !isValidIcsUrl(r.sourceId, r.url));
    if (invalid) {
      toast.error(`Enter a valid ${ICS_SOURCES[invalid.sourceId].name} calendar link.`);
      return;
    }
    const unsupported = filled.find((r) => !ICS_SOURCES[r.sourceId].previewEndpoint);
    if (unsupported) {
      toast.error(`Importing ${ICS_SOURCES[unsupported.sourceId].name} calendar links isn't available yet.`);
      return;
    }

    setIcsConnecting(true);
    try {
      const found: PendingFeed[] = [];
      for (const row of filled) {
        const source = ICS_SOURCES[row.sourceId];
        const url = row.url.trim();
        const res = await backendFetch(source.previewEndpoint as string, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          toast.error(json?.message || `Could not read that ${source.name} calendar.`);
          return;
        }
        const events = eventsFromPreview(json);
        if (events.length > 0) found.push({ key: row.key, sourceId: row.sourceId, url, events });
      }
      if (found.length === 0) {
        toast.error("No games were found in that calendar.");
        return;
      }
      setPending(found);
      setLastRead("ics");
      const total = found.reduce((n, f) => n + f.events.length, 0);
      toast.success(`Found ${games(total)}. Check the summary, then import them.`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIcsConnecting(false);
    }
  };

  // The footer's Import: bring the read feeds' games in, then back to the Schedule.
  const importPending = async () => {
    const schoolId = sessionStorage.getItem(SCHOOL_ID_KEY);
    if (!schoolId) {
      toast.error(NO_SCHOOL);
      return;
    }
    setImporting(true);
    const done: string[] = [];
    try {
      for (const feed of pending) {
        const { platform } = ICS_SOURCES[feed.sourceId];
        const res = await backendFetch(routes.api.importIcs(schoolId), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: feed.url, platform }),
        });
        if (!res.ok) {
          const json = await res.json().catch(() => null);
          toast.error(json?.message || `Failed to import the ${platform} schedule.`);
          return;
        }
        done.push(feed.key);
      }
      const names = [...new Set(pending.map((f) => ICS_SOURCES[f.sourceId].name))];
      toast.success(`${names.join(" & ")} schedule imported.`);
      router.push(routes.ui.schedule);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      // A feed already imported isn't imported twice on a retry.
      setPending((feeds) => feeds.filter((f) => !done.includes(f.key)));
      setImporting(false);
    }
  };

  // The Import summary: the source read last, else the tournament's Exposure connection.
  const icsSummary: ImportSummaryData | null =
    pending.length > 0
      ? {
          source: {
            label: [...new Set(pending.map((f) => ICS_SOURCES[f.sourceId].name))].join(", "),
            logo: pending[0].sourceId,
          },
          events: pending.flatMap((f) => f.events),
          sport: null,
          season: null,
          syncType: "One-way Sync",
        }
      : null;
  const fileSummary = uploaded ? summaryFromFile(uploaded) : null;
  const apiSummary: ImportSummaryData | null =
    variant === "tournament" && exposureSync.exposure.hasCredentials
      ? {
          source: { label: "Exposure Events (API)", logo: "exposure" },
          events: null,
          sport: null,
          season: null,
          syncType: "One-way Sync",
        }
      : null;
  const summary = (lastRead === "ics" ? (icsSummary ?? fileSummary) : (fileSummary ?? icsSummary)) ?? apiSummary;

  // Footer: Import what Connect read; an uploaded file's games (saved on upload) or a finished Exposure sync can
  // be viewed on the Schedule; with nothing read yet there's nothing to import.
  const pendingCount = pending.reduce((n, f) => n + f.events.length, 0);
  const uploadedCount = uploaded?.scheduleEvents?.length ?? 0;
  const primary =
    pendingCount > 0
      ? { label: importing ? "Importing…" : `Import ${Games(pendingCount)}`, onClick: importPending, disabled: importing }
      : uploadedCount > 0
        ? { label: `View ${Games(uploadedCount)}`, onClick: backToSchedule, disabled: false }
        : exposureSync.syncedThisVisit
          ? { label: "View Games", onClick: backToSchedule, disabled: false }
          : { label: "Import Games", onClick: () => undefined, disabled: true };

  const uploadCard = (
    <UploadCard
      badge="A"
      resetKey={uploadKey}
      reading={reading}
      onFile={(file) => void handleFile(file)}
      onClear={clearUpload}
      canPreview={!!uploaded}
      onPreview={() => setShowPreview(true)}
      rowErrors={rowErrors}
    />
  );
  const icsCard = (badge: string, title: string, description: string) => (
    <IcsCard
      badge={badge}
      title={title}
      description={description}
      mode={variant === "club-team" ? "picker" : "list"}
      rows={icsRows}
      onUrlChange={(key, url) => editRow(key, { url })}
      onPlatformChange={(key, sourceId) => editRow(key, { sourceId })}
      connecting={icsConnecting}
      onConnect={() => void handleIcsConnect()}
    />
  );

  return (
    <>
      {/* At 1440px (90rem, in rem so it sorts after `xl`) Figma keeps the 736px and 348px columns, 4px more than
          the content width: the side column runs past the edge rather than narrow the form. Wider screens (Figma
          has no frame for them) grow both columns in that 736:348 ratio, so the page fills the width. */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,736fr)_minmax(0,348fr)] min-[90rem]:grid-cols-[minmax(736px,736fr)_minmax(348px,348fr)] gap-6 xl:gap-10 items-start">
        <div className="flex min-w-0 flex-col gap-6 lg:gap-10">
          {variant === "school" && (
            <>
              {uploadCard}
              <ConnectorsCard badge="B" />
            </>
          )}
          {variant === "league" &&
            icsCard(
              "A",
              "Sync from calendar link (.ics)",
              "Paste the public .ics calendar link from your league platform. We update your games automatically."
            )}
          {variant === "tournament" && (
            <>
              <ExposureCard badge="A" sync={exposureSync} />
              {icsCard(
                "B",
                "Sync from calendar link (.ics)",
                "Use a public .ics link from LeagueApps or Exposure if you don't have API access."
              )}
            </>
          )}
          {variant === "club-team" && (
            <>
              {uploadCard}
              {icsCard(
                "B",
                "Connect your league platform",
                "Paste the .ics link from the league management tool your club uses."
              )}
            </>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:gap-10">
          <InfoCard variant="tip" title="Tip">
            You can update or re-sync your schedule at any time from the Schedule page.
          </InfoCard>
          <ImportSummary data={summary} />
        </div>
      </div>

      {/* Preview Data — the uploaded file's games */}
      <SchedulePreviewModal isOpen={showPreview} onClose={() => setShowPreview(false)} school={uploaded} />

      <WizardFooter
        onBack={backToSchedule}
        backLabel="Cancel"
        backClassName="px-6"
        primaryLabel={primary.label}
        onPrimary={() => void primary.onClick()}
        primaryDisabled={primary.disabled}
        primaryClassName="min-w-[177px] px-[25px]"
      />
    </>
  );
}
