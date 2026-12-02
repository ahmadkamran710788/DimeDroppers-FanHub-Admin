"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate, toOptions } from "@/utils/helper";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import MultiSelect from "@/components/common/multi-select";
import RadioCards from "@/components/common/radio-cards";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import SplitCard from "@/components/organization/affiliate-program/split-card";
import { APPROVAL_OPTIONS } from "@/components/organization/affiliate-program/data";
import {
  ACTION_DANGER,
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  LABEL,
  PANEL,
  PANEL_TITLE,
  SELECT,
} from "@/components/sponsor/affiliate-program/styles";
import type { OrgApprovalMode, OrgMerchantOverview } from "@/utils/types/affiliate-program";

interface OrgSettingsProps {
  overview: OrgMerchantOverview;
  onSaved: (overview: OrgMerchantOverview) => void;
  // Read the terms (and accept a new version).
  onReadTerms: () => void;
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v));

// Settings tab: how merchants join, the categories kept out, and pausing or resuming the organization's part
// in the program (PATCH /settings, FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.6).
export default function OrgSettings({ overview, onSaved, onReadTerms }: OrgSettingsProps) {
  const participation = overview.participation;
  const [approvalMode, setApprovalMode] = useState<OrgApprovalMode>(participation?.approvalMode ?? "AUTO_ACCEPT");
  const [blocked, setBlocked] = useState<string[]>(participation?.blockedCategories ?? []);
  const [saving, setSaving] = useState(false);
  const [pausing, setPausing] = useState(false);

  if (!participation) return null;
  const paused = participation.status === "INACTIVE";
  const changed = approvalMode !== participation.approvalMode || !sameList(blocked, participation.blockedCategories);

  async function patch(body: { approvalMode?: OrgApprovalMode; blockedCategories?: string[]; active?: boolean }) {
    const r = await sponsorRequest<OrgMerchantOverview>("PATCH", routes.api.orgMerchantSettings, { body });
    if (r.view) {
      onSaved(r.view);
      return r.view;
    }
    toast.error(r.message ?? "Couldn't save the settings, please try again.");
    // Resuming needs the latest terms accepted first.
    if (r.status === 409 && /terms/i.test(r.message ?? "")) onReadTerms();
    return null;
  }

  async function save() {
    if (!participation) return;
    const body: { approvalMode?: OrgApprovalMode; blockedCategories?: string[] } = {};
    if (approvalMode !== participation.approvalMode) body.approvalMode = approvalMode;
    if (!sameList(blocked, participation.blockedCategories)) body.blockedCategories = blocked;
    setSaving(true);
    const saved = await patch(body);
    setSaving(false);
    if (saved) toast.success("Settings saved");
  }

  const terms = overview.terms;
  return (
    <div className="flex flex-col gap-6">
      <section aria-label="How merchants join" className={PANEL}>
        <h3 className={PANEL_TITLE}>How merchants join</h3>
        <div className="flex flex-col gap-2">
          <p id="org-affiliate-settings-approval" className={LABEL}>
            Approval
          </p>
          <RadioCards
            options={APPROVAL_OPTIONS}
            value={approvalMode}
            onChange={setApprovalMode}
            labelledBy="org-affiliate-settings-approval"
            disabled={saving}
          />
          {approvalMode === "AUTO_ACCEPT" && participation.approvalMode !== "AUTO_ACCEPT" && (
            <p className="text-sm text-[#ffc999]">
              Requests already waiting are not approved by this change. Approve or decline them on Merchants.
            </p>
          )}
        </div>
        <MultiSelect
          label="Business categories to keep out"
          labelHint="new requests in these are refused"
          name="org-affiliate-settings-blocked"
          value={blocked}
          onChange={(value) => setBlocked(Array.isArray(value) ? value : [])}
          options={toOptions(overview.categories)}
          placeholder="No categories blocked"
          searchPlaceholder="Search categories"
          disabled={saving}
          variant="dark"
          className="max-w-[520px]"
          labelClassName={LABEL}
          selectClassName={SELECT}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            label={saving ? "Saving…" : "Save settings"}
            onClick={save}
            disabled={!changed || saving}
            className={ACTION_PRIMARY}
          />
          {changed && (
            <Button
              label="Undo"
              onClick={() => {
                setApprovalMode(participation.approvalMode);
                setBlocked(participation.blockedCategories);
              }}
              disabled={saving}
              className={ACTION_OUTLINE}
            />
          )}
        </div>
      </section>

      <section aria-label="Terms and split" className={PANEL}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className={PANEL_TITLE}>Terms and split</h3>
          <Button label="Read terms" onClick={onReadTerms} className={ACTION_OUTLINE} />
        </div>
        <SplitCard split={terms.acceptedSplit ?? terms.currentSplit} />
        <p className="text-sm text-[#a8a8a8]">
          {terms.acceptedVersion
            ? `You accepted version ${terms.acceptedVersion}${terms.acceptedAt ? ` on ${formatInstantDate(terms.acceptedAt)}` : ""}.`
            : "Not accepted yet."}
        </p>
      </section>

      <section aria-label="Pause" className={PANEL}>
        <h3 className={PANEL_TITLE}>{paused ? "Paused" : "Pause the program"}</h3>
        <p className="text-[15px] text-[#bdbdbd]">
          {paused
            ? "New merchant requests are stopped and your merchants are paused. Resume to bring them back."
            : "Pausing stops new requests and pauses every merchant linked to you, until you resume."}
        </p>
        <Button
          label={paused ? "Resume" : "Pause"}
          onClick={() => setPausing(true)}
          className={cn(paused ? ACTION_PRIMARY : ACTION_DANGER, "self-start")}
        />
      </section>

      <ConfirmModal
        isOpen={pausing}
        onClose={() => setPausing(false)}
        title={paused ? "Resume" : "Pause"}
        message={
          paused
            ? "Resume the Affiliate Program? Merchants can ask again and your paused merchants come back."
            : "Pause the Affiliate Program? Your merchants are paused and new requests stop until you resume."
        }
        confirmLabel={paused ? "Resume" : "Pause"}
        busyLabel="Saving…"
        destructive={!paused}
        onConfirm={async () => {
          const saved = await patch({ active: paused });
          if (saved) toast.success(paused ? "Affiliate Program resumed" : "Affiliate Program paused");
          return saved !== null;
        }}
      />
    </div>
  );
}
