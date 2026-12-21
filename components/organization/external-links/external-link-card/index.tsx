"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import FailedAlert from "@/components/organization/external-links/failed-alert";
import { checkLink, lastCheckedLabel, type LinkCheck } from "@/components/organization/external-links/link-check";
import StatusChip, { type LinkStatus } from "@/components/organization/external-links/status-chip";
import type { ExternalLinkConfig } from "@/components/organization/external-links/data";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

interface ExternalLinkCardProps {
  config: ExternalLinkConfig;
}

// Figma External Links card (6.1–6.3): the provider logo, title and status chip, the link field with "Test
// connection" (testable providers only), the failed-test alert, and "Last checked" / "Not saved yet" beside Save.
export default function ExternalLinkCard({ config }: ExternalLinkCardProps) {
  const { savedSchool, refreshSchool } = useSetup();

  const savedUrl = ((savedSchool?.[config.savedField] as string | null | undefined) ?? "").trim();
  const [url, setUrl] = useState(savedUrl);
  const [error, setError] = useState("");
  const [check, setCheck] = useState<LinkCheck>({ kind: "idle" });
  const [saving, setSaving] = useState(false);

  // Prefill once the saved school arrives (React's "adjust state on prop change" pattern).
  const [syncedUrl, setSyncedUrl] = useState(savedUrl);
  if (savedUrl !== syncedUrl) {
    setSyncedUrl(savedUrl);
    if (!url) setUrl(savedUrl);
  }

  // Check a saved link as soon as it's known (and again after each save), so the chip says Connected or Connection
  // failed without pressing Test. The backend doesn't keep link health yet, so nothing is stored.
  useEffect(() => {
    if (!config.testable || !savedUrl) return;
    const controller = new AbortController();
    checkLink(savedUrl, controller.signal)
      .then((result) => {
        const checkedAt = new Date();
        setCheck(
          result.kind === "ok"
            ? { kind: "ok", url: savedUrl, checkedAt }
            : result.kind === "failed"
              ? { kind: "failed", url: savedUrl, checkedAt, status: result.status }
              : { kind: "untestable", url: savedUrl }
        );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [config.testable, savedUrl]);

  const current = url.trim();
  const dirty = current !== savedUrl;
  // A test result only counts for the link it was run on.
  const result = check.kind !== "idle" && check.url === current ? check : null;
  const failed = result?.kind === "failed" ? result : null;

  const checking = result?.kind === "checking";
  // A test of the link in the field shows its outcome, saved or not; an unsaved link nobody tested says so.
  const status: LinkStatus = checking
    ? "checking"
    : result?.kind === "ok"
      ? "connected"
      : failed
        ? "failed"
        : dirty
          ? "unsaved"
          : !current
            ? "not-set"
            : !config.testable || result?.kind === "untestable"
              ? "not-testable"
              : // The saved link's first check is still on its way.
                "checking";

  const checked = result?.kind === "ok" || result?.kind === "failed" ? lastCheckedLabel(result.checkedAt) : "";
  const footer = dirty ? (checked ? `${checked} · Not saved yet` : "Not saved yet") : checked;

  const validate = (): string | null => {
    // An optional link may be saved empty (clears it).
    if (!current) return config.optional ? null : `${config.label} is required.`;
    try {
      if (new URL(current).protocol !== "https:") return "Link must start with https://";
    } catch {
      return `Enter a valid link, e.g. ${config.placeholder}`;
    }
    return null;
  };

  const testConnection = async () => {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    const tested = current;
    setCheck({ kind: "checking", url: tested });
    const res = await checkLink(tested);
    const checkedAt = new Date();
    if (res.kind === "invalid") {
      setCheck({ kind: "untestable", url: tested });
      setError(res.message);
      return;
    }
    setCheck(
      res.kind === "ok"
        ? { kind: "ok", url: tested, checkedAt }
        : { kind: "failed", url: tested, checkedAt, status: res.status }
    );
    // A failed test shows its alert under the field; a working one says so here too.
    if (res.kind === "ok") toast.success(`Connected: your ${config.providerName} link works.`);
  };

  const save = async () => {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    const schoolId = sessionStorage.getItem("fanhub:schoolId");
    if (!schoolId) {
      toast.error("No school found. Please sign in again.");
      return;
    }
    setSaving(true);
    try {
      // apiCall shows the error toast itself on failure.
      const { success } = await apiCall({
        endpoint: routes.api.featureLinks(schoolId),
        method: "PATCH",
        data: { [config.payloadKey]: current },
        showSuccessToast: true,
        successMessage: current ? `${config.title} link saved.` : `${config.title} link removed.`,
      });
      if (success) {
        setUrl(current);
        await refreshSchool();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="w-full rounded-[8px] bg-[#ffffff0f] p-6 flex flex-col gap-6 overflow-hidden isolate">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-[8px] border border-[#ffffff1a] bg-[#ffffff0f]">
          <div className={cn("absolute", config.logoInset)}>
            <Image src={config.logo} alt={config.logoAlt} fill sizes="72px" className="object-fill" />
          </div>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">{config.title}</h2>
          <p className="text-base leading-6 text-[#ffffffb3]">{config.description}</p>
        </div>
        <StatusChip status={status} />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          label={config.label}
          name={`external-link-${config.id}`}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError("");
          }}
          placeholder={config.placeholder}
          error={error}
          className="flex-1 min-w-0"
          labelClassName="leading-6 text-white"
          inputClassName={cn(
            "truncate placeholder:text-[rgba(11,28,45,0.5)]",
            // Figma: red while the tested link fails (6.2), purple while it differs from the saved one (6.3).
            failed
              ? "border-[#f24d4d] focus:border-[#f24d4d]"
              : dirty && "border-[#c78cff] focus:border-[#c78cff]"
          )}
          autoComplete="url"
        />
        {config.testable && (
          <Button
            variant="glass"
            label={checking ? "Testing…" : "Test connection"}
            onClick={testConnection}
            // Nothing to test in an empty field.
            disabled={!current || checking}
            className="shrink-0 self-start sm:mt-8 px-6 whitespace-nowrap disabled:opacity-40"
          />
        )}
      </div>

      {failed && (
        <FailedAlert
          providerName={config.providerName}
          status={failed.status}
          onOpenLink={() => window.open(current, "_blank", "noopener,noreferrer")}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm leading-5 text-[#ffffff80]" aria-live="polite">
          {footer}
        </p>
        <Button
          variant="cta"
          label={saving ? "Saving…" : config.saveLabel}
          onClick={save}
          // Only once the link has changed (Figma 6.3).
          disabled={!dirty || saving}
          className="whitespace-nowrap disabled:opacity-40"
        />
      </div>
    </section>
  );
}
