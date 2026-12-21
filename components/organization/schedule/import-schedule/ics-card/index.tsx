"use client";

import Image from "next/image";
import { XCircle } from "lucide-react";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Toggle from "@/components/common/toggle";
import Tooltip from "@/components/common/tooltip";
import {
  CLUB_PLATFORM_OPTIONS,
  ICS_SOURCES,
  isValidIcsUrl,
  type IcsSourceId,
} from "@/components/organization/schedule/import-schedule/data";
import PlatformLogo from "@/components/organization/schedule/import-schedule/platform-logo";

// One link field: its platform and what's typed. `key` names the field in the page's state.
export interface IcsRow {
  key: string;
  sourceId: IcsSourceId;
  url: string;
}

interface IcsCardProps {
  badge: string;
  title: string;
  description: string;
  // "list": a logo and a link per platform (League, Tournament). "picker": one link with its platform picked
  // from a dropdown (Club team).
  mode: "list" | "picker";
  rows: IcsRow[];
  onUrlChange: (key: string, url: string) => void;
  onPlatformChange?: (key: string, sourceId: IcsSourceId) => void;
  autoSync: boolean;
  onAutoSyncChange: (on: boolean) => void;
  connecting: boolean;
  onConnect: () => void;
}

// The link field: the green check once the link looks right (Figma "u:check-circle"), a red cross and border
// when it doesn't.
function LinkField({ row, onUrlChange }: { row: IcsRow; onUrlChange: IcsCardProps["onUrlChange"] }) {
  const hasValue = row.url.trim().length > 0;
  const valid = isValidIcsUrl(row.sourceId, row.url);
  return (
    <Input
      label={`${ICS_SOURCES[row.sourceId].name} calendar link`}
      labelClassName="sr-only"
      name={`ics-${row.key}`}
      value={row.url}
      onChange={(e) => onUrlChange(row.key, e.target.value)}
      placeholder="https://"
      inputMode="url"
      className="flex-1 min-w-0"
      inputClassName={hasValue && !valid ? "border-error focus:border-error" : undefined}
      suffix={
        hasValue &&
        (valid ? (
          <Image src="/icons/icon-check-circle.svg" alt="Valid link" width={24} height={24} className="block size-6" />
        ) : (
          <XCircle className="block size-6 text-error" aria-label="Not a valid link" />
        ))
      }
    />
  );
}

// Figma "Sync from calendar link (.ics)" (2.5b League, 2.5c Tournament) and "Connect your league platform"
// (2.5d Club team). Connect reads the feeds; the footer's Import brings their games in.
export default function IcsCard({
  badge,
  title,
  description,
  mode,
  rows,
  onUrlChange,
  onPlatformChange,
  autoSync,
  onAutoSyncChange,
  connecting,
  onConnect,
}: IcsCardProps) {
  return (
    <SectionCard badge={badge} title={title} description={description} relaxed>
      {rows.map((row) =>
        mode === "picker" ? (
          <div key={row.key} className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Select
              label="Platform"
              labelClassName="sr-only"
              name={`ics-platform-${row.key}`}
              value={row.sourceId}
              onChange={(e) => onPlatformChange?.(row.key, e.target.value as IcsSourceId)}
              options={CLUB_PLATFORM_OPTIONS}
              className="w-full sm:w-[200px] shrink-0"
            />
            <LinkField row={row} onUrlChange={onUrlChange} />
          </div>
        ) : (
          <div key={row.key} className="flex items-center gap-6">
            <PlatformLogo id={row.sourceId} />
            <LinkField row={row} onUrlChange={onUrlChange} />
          </div>
        )
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button
          variant="glass"
          label={connecting ? "Connecting…" : "Connect"}
          onClick={onConnect}
          disabled={connecting}
          className="w-[177px]"
        />
        <div className="flex items-center gap-2">
          <Tooltip label="Keep your games updated from the calendar" side="top">
            <span tabIndex={0} aria-label="What is Auto Sync?" className="inline-flex rounded-full outline-none">
              <Image src="/icons/icon-help-circle.svg" alt="" width={24} height={24} className="size-6" />
            </span>
          </Tooltip>
          <Toggle
            label="Auto Sync"
            checked={autoSync}
            onChange={onAutoSyncChange}
            labelPosition="right"
            className="gap-2"
            labelClassName="font-semibold leading-6"
          />
        </div>
      </div>
    </SectionCard>
  );
}
