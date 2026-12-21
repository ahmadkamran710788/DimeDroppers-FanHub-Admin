"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import type { useExposureSync } from "@/components/organization/schedule/import-schedule/use-exposure-sync";
import { cn } from "@/utils/cn";

// White labels on the dark card (Figma "Field · Title": Inter Medium 16/24).
const LABEL = "text-white leading-6";

// Exposure Events is the only tournament platform with an API integration.
const PLATFORM_OPTIONS = [{ label: "Exposure Events", value: "exposure" }];

interface ExposureCardProps {
  badge: string;
  sync: ReturnType<typeof useExposureSync>;
}

// Figma "Connect your tournament platform" (2.5c Tournament): the platform, its API and secret keys, Connect
// (save the keys and start a sync), Update now (sync again) and the sync's state beside them.
export default function ExposureCard({ badge, sync }: ExposureCardProps) {
  const { exposure, connecting, resyncing, slowSync, connect, resync } = sync;
  const [platform, setPlatform] = useState("exposure");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [errors, setErrors] = useState<{ apiKey?: string; apiSecret?: string }>({});

  const syncing = exposure.syncStatus === "IN_PROGRESS";
  const failed = exposure.syncStatus === "FAILED";
  // The saved keys never come back from the backend, so a connected account shows empty fields that say so.
  const keyPlaceholder = exposure.hasCredentials ? "Connected · enter a new key to change it" : "API key";
  const secretPlaceholder = exposure.hasCredentials ? "Connected · enter a new key to change it" : "Secret key";

  const submit = async () => {
    const next: typeof errors = {};
    if (!apiKey.trim()) next.apiKey = "API key is required";
    if (!apiSecret.trim()) next.apiSecret = "Secret key is required";
    setErrors(next);
    if (next.apiKey || next.apiSecret) return;
    if (await connect(apiKey.trim(), apiSecret.trim())) {
      setApiKey("");
      setApiSecret("");
    }
  };

  const status = syncing
    ? slowSync
      ? "This is taking longer than usual, still checking…"
      : "Syncing…"
    : failed
      ? exposure.syncMessage || "Sync failed"
      : "Auto-updates every 15 min";

  return (
    <SectionCard
      badge={badge}
      relaxed
      title="Connect your tournament platform"
      description="Bring in tournament schedules, divisions and results through the platform API. Each tournament has its own API key."
    >
      <div className="flex flex-col gap-6">
        <Select
          label="Platform"
          labelClassName={LABEL}
          name="exposure-platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          options={PLATFORM_OPTIONS}
        />
        <Input
          label="API key"
          required
          labelClassName={LABEL}
          name="exposure-api-key"
          value={apiKey}
          onChange={(e) => {
            setApiKey(e.target.value);
            if (errors.apiKey) setErrors((p) => ({ ...p, apiKey: "" }));
          }}
          placeholder={keyPlaceholder}
          autoComplete="off"
          error={errors.apiKey}
        />
        <Input
          label="Secret key"
          required
          type="password"
          labelClassName={LABEL}
          name="exposure-api-secret"
          value={apiSecret}
          onChange={(e) => {
            setApiSecret(e.target.value);
            if (errors.apiSecret) setErrors((p) => ({ ...p, apiSecret: "" }));
          }}
          placeholder={secretPlaceholder}
          autoComplete="new-password"
          error={errors.apiSecret}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="cta" label={connecting ? "Connecting…" : "Connect"} onClick={() => void submit()} disabled={connecting} />
        <Button
          variant="glass"
          label={syncing || resyncing ? "Syncing…" : "Update now"}
          onClick={() => void resync()}
          disabled={!exposure.hasCredentials || syncing || resyncing || connecting}
          className="px-6"
        />
        <p role="status" className={cn("text-xs leading-[19px]", failed ? "text-error" : "text-white/60")}>
          {status}
        </p>
      </div>
    </SectionCard>
  );
}
