"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import FailedAlert from "@/components/organization/external-links/failed-alert";
import LinkCard, { LINK_LABEL_CLASS, linkInputClass } from "@/components/organization/external-links/link-card";
import { checkLink, lastCheckedLabel, type LinkCheck } from "@/components/organization/external-links/link-check";
import type { LinkStatus } from "@/components/organization/external-links/status-chip";
import type { ExternalLinkConfig } from "@/components/organization/external-links/data";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { isCheckableHost } from "@/utils/constants/link-check-hosts";
import { routes } from "@/utils/routes";

interface ExternalLinkCardProps {
  config: ExternalLinkConfig;
}

// Whether "Test Connection" can check `url`: a valid https link on one of the card's test sites.
function onTestHost(url: string, hosts: string[] | undefined): boolean {
  if (!hosts || !url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && isCheckableHost(parsed.hostname, hosts);
  } catch {
    return false;
  }
}

// Figma External Links card (6.1–6.3, 1025:5458) for a feature link (Ticketing, Streaming, Team store,
// Fundraising): the link field with "Test Connection" (testable links only) and its hint, the failed-test alert,
// and "Last checked" / "Not saved yet" beside Save. A testable link is saved once its test passes.
export default function ExternalLinkCard({ config }: ExternalLinkCardProps) {
  const { savedSchool, refreshSchool } = useSetup();
  const testable = !!config.testHosts;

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
  const savedTestable = onTestHost(savedUrl, config.testHosts);
  useEffect(() => {
    if (!savedTestable) return;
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
  }, [savedTestable, savedUrl]);

  const current = url.trim();
  const dirty = current !== savedUrl;
  // A link the test can reach. A fundraising page on another site is saved without one.
  const canTest = onTestHost(current, config.testHosts);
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
            : !canTest || result?.kind === "untestable"
              ? "not-testable"
              : // The saved link's first check is still on its way.
                "checking";

  const checked = result?.kind === "ok" || result?.kind === "failed" ? lastCheckedLabel(result.checkedAt) : "";
  const footer = dirty ? (checked ? `${checked} · Not saved yet` : "Not saved yet") : checked;

  // Figma: "You can save after a successful test" — a link the test can reach is saved once it passes; an
  // optional link may be cleared.
  const canSave =
    dirty &&
    (!current ? !!config.optional : !canTest || result?.kind === "ok" || result?.kind === "untestable");
  // The hint under an empty field, or a changed one that still needs its test.
  const showHint = testable && !failed && (!current || (dirty && canTest && result?.kind !== "ok"));

  const validate = (): string | null => {
    // An optional link may be saved empty (clears it).
    if (!current) return config.optional ? null : `${config.label} is required.`;
    try {
      if (new URL(current).protocol !== "https:") return "Link must start with https://";
    } catch {
      return `Enter a valid link, e.g. ${config.placeholder}`;
    }
    if (config.strictHost && !canTest) return `Enter your ${config.providerName} link, e.g. ${config.placeholder}`;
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
    if (res.kind === "ok") toast.success(`Connected: ${config.strictHost ? `your ${config.providerName} link` : config.providerName.toLowerCase()} works.`);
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
    <LinkCard
      title={config.title}
      description={config.description}
      status={status}
      logo={config.logo}
      footer={footer}
      saveLabel={config.saveLabel}
      saving={saving}
      canSave={canSave}
      onSave={save}
    >
      <div className="flex flex-col gap-2">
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
            labelClassName={LINK_LABEL_CLASS}
            inputClassName={linkInputClass({ dirty, failed: !!failed })}
            autoComplete="url"
          />
          {testable && (
            <Button
              variant="glass"
              label={checking ? "Testing…" : "Test Connection"}
              onClick={testConnection}
              // Nothing to test in an empty field, or on a site the test can't reach (a GoFan / NFHS Network field
              // still says why when pressed).
              disabled={!current || checking || (!config.strictHost && !canTest)}
              className="shrink-0 sm:self-start sm:mt-8 px-6 whitespace-nowrap disabled:opacity-40"
            />
          )}
        </div>
        {showHint && (
          <p className="sm:h-6 flex items-center text-xs leading-[19px] text-white/70">
            Paste your link, then test it. You can save after a successful test.
          </p>
        )}
      </div>

      {failed && (
        <FailedAlert
          providerName={config.providerName}
          status={failed.status}
          onOpenLink={() => window.open(current, "_blank", "noopener,noreferrer")}
        />
      )}
    </LinkCard>
  );
}
