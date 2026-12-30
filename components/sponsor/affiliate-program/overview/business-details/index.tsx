"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import AgreementDialog from "@/components/sponsor/affiliate-program/agreement-dialog";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { businessSchema } from "@/components/sponsor/affiliate-program/schema";
import { PROGRAM_TONE, fieldErrorsOf } from "@/components/sponsor/affiliate-program/data";
import {
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  INPUT,
  LABEL,
  PANEL,
  PANEL_TITLE,
} from "@/components/sponsor/affiliate-program/styles";
import type { MerchantOverview } from "@/utils/types/affiliate-program";

interface BusinessDetailsProps {
  overview: MerchantOverview;
}

const FIELDS = ["legalName", "website"] as const;

// The legal name and website the program uses (PATCH /, changed fields only), the program's status and the
// agreement the sponsor accepted.
export default function BusinessDetails({ overview }: BusinessDetailsProps) {
  const { setOverview, readOnly } = useAffiliateProgram();
  const program = overview.program;
  const [editing, setEditing] = useState(false);
  const [legalName, setLegalName] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(false);

  if (!program) return null;

  function startEdit() {
    setLegalName(program?.legalName ?? "");
    setWebsite(program?.website ?? "");
    setErrors({});
    setEditing(true);
  }

  async function save() {
    if (!(await validateAndSetErrors(businessSchema, { legalName, website }, setErrors))) return;
    const body: Record<string, string | null> = {};
    if (legalName.trim() !== (program?.legalName ?? "")) body.legalName = legalName.trim();
    if (website.trim() !== (program?.website ?? "")) body.website = website.trim() || null;
    if (Object.keys(body).length === 0) {
      setEditing(false);
      return;
    }
    setSaving(true);
    const r = await sponsorRequest<MerchantOverview>("PATCH", routes.api.merchantProgram, { body });
    setSaving(false);
    if (r.view) {
      setOverview(r.view);
      setEditing(false);
      toast.success("Business details saved");
      return;
    }
    setErrors(fieldErrorsOf(r.errors, FIELDS));
    toast.error(r.message ?? "Couldn't save the business details, please try again.");
  }

  const agreement = overview.agreement;
  const rows: [string, React.ReactNode][] = [
    ["Brand", overview.brand.name],
    ["Legal business name", program.legalName || "—"],
    ["Website", program.website || "—"],
    ["Status", <StatusBadge key="status" label={program.statusLabel} tone={PROGRAM_TONE[program.status]} />],
    ["Joined", formatInstantDate(program.createdAt)],
    [
      "Agreement",
      agreement.acceptedVersion
        ? `Version ${agreement.acceptedVersion}${agreement.acceptedAt ? ` · accepted ${formatInstantDate(agreement.acceptedAt)}` : ""}`
        : "Not accepted",
    ],
  ];

  return (
    <section aria-label="Business details" className={PANEL}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={PANEL_TITLE}>Business details</h3>
        <div className="flex flex-wrap gap-2">
          <Button label="Read agreement" onClick={() => setReading(true)} className={ACTION_OUTLINE} />
          {!editing && !readOnly && <Button label="Edit" onClick={startEdit} className={ACTION_OUTLINE} />}
        </div>
      </div>

      {editing ? (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Legal business name"
              name="affiliate-edit-legal-name"
              value={legalName}
              onChange={(e) => {
                setLegalName(e.target.value);
                if (errors.legalName) setErrors((prev) => ({ ...prev, legalName: "" }));
              }}
              maxLength={200}
              required
              error={errors.legalName}
              variant="dark"
              labelClassName={LABEL}
              inputClassName={INPUT}
            />
            <Input
              label="Website"
              name="affiliate-edit-website"
              value={website}
              onChange={(e) => {
                setWebsite(e.target.value);
                if (errors.website) setErrors((prev) => ({ ...prev, website: "" }));
              }}
              placeholder="https://"
              type="url"
              error={errors.website}
              variant="dark"
              labelClassName={LABEL}
              inputClassName={INPUT}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button label={saving ? "Saving…" : "Save"} onClick={save} disabled={saving} className={ACTION_PRIMARY} />
            <Button label="Cancel" onClick={() => setEditing(false)} disabled={saving} className={ACTION_OUTLINE} />
          </div>
        </div>
      ) : (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="min-w-0 flex flex-col gap-1">
              <dt className={LABEL}>{label}</dt>
              <dd className={cn("text-[15px] text-white break-words")}>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <AgreementDialog mode="view" isOpen={reading} onClose={() => setReading(false)} />
    </section>
  );
}
