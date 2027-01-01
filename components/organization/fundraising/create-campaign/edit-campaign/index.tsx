"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DateField from "@/components/common/date-field";
import FormPage, { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import WizardFooter from "@/components/common/wizard-footer";
import { datePart, endOfDay, moneyDisplay, typedAmount } from "@/components/organization/fundraising/create-campaign/data";
import { DESCRIPTION_MAX, NAME_MAX, editCampaignSchema } from "@/components/organization/fundraising/create-campaign/schema";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { orgKindOf, useAuth } from "@/context/auth";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { Campaign, TournamentTeamRef, UpdateCampaignPayload } from "@/utils/types/campaign";
import { validateAndSetErrors } from "@/utils/validation";

interface Form {
  name: string;
  teamId: string;
  goal: string;
  startDate: string;
  endDate: string;
  description: string;
}

const formFor = (c: Campaign): Form => ({
  name: c.title,
  teamId: c.teamId ?? "",
  goal: String(c.goalAmount),
  // The API has no start date; a campaign starts when it is created.
  startDate: datePart(c.createdAt),
  endDate: datePart(c.endDate),
  description: c.description ?? "",
});

// Only what changed; a cleared description is sent as null.
const changesFrom = (before: Form, form: Form): UpdateCampaignPayload => {
  const description = form.description.trim();
  return {
    ...(form.name.trim() !== before.name && { title: form.name.trim() }),
    // A tournament campaign's team is fixed once created (its teamId stays "").
    ...(form.teamId && form.teamId !== before.teamId && { teamId: form.teamId }),
    ...(Number(form.goal) !== Number(before.goal) && { goalAmount: Number(form.goal) }),
    ...(form.endDate !== before.endDate && { endDate: endOfDay(form.endDate) }),
    ...(description !== before.description && { description: description || null }),
  };
};

// Figma 15.5 Edit campaign: one card with the name, team, goal, dates and description, loaded from GET /campaigns/{id}
// and saved with PATCH (only what changed).
export default function EditCampaign({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const isTournament = orgKindOf(useAuth().org) === "tournament";
  const { teams } = useOrgTeams(!isTournament);
  // An edited tournament campaign's team, division and event (shown, not changed).
  const [tournamentTeam, setTournamentTeam] = useState<TournamentTeamRef | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  // The loaded campaign's values, to send only what changed.
  const [original, setOriginal] = useState<Form | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: Campaign[] }>({ endpoint: routes.api.campaign(campaignId), method: "GET" }).then((result) => {
      if (cancelled) return;
      const campaign = result.success ? result.data?.data?.[0] : undefined;
      if (!campaign) {
        setLoadFailed(true);
        return;
      }
      const values = formFor(campaign);
      setTournamentTeam(campaign.tournamentTeam ?? null);
      setOriginal(values);
      setForm(values);
    });
    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  const teamOptions = teams.map((t) => ({ label: `${t.name} · ${t.sport}`, value: t.id }));

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const back = () => router.push(routes.ui.fundraising);

  const handleSave = async () => {
    if (!form || !original) return;
    if (!(await validateAndSetErrors(editCampaignSchema(isTournament), form, setErrors))) return;
    const changes = changesFrom(original, form);
    if (Object.keys(changes).length === 0) return back();

    setSaving(true);
    const { success } = await apiCall({
      endpoint: isTournament ? routes.api.tournamentCampaign(campaignId) : routes.api.campaign(campaignId),
      method: "PATCH",
      data: { ...changes },
      showSuccessToast: true,
      successMessage: "Campaign updated",
    });
    setSaving(false);
    if (success) back();
  };

  return (
    <FormPage
      back={{ href: routes.ui.fundraising, label: "Back to Fundraising" }}
      title="Edit campaign"
      description="Update the details of this fundraising campaign."
      descriptionClassName="leading-6"
      info={{
        title: "What happens next?",
        body: "Fans see your changes in Support a Team right after you save. The start date can’t be changed once the campaign is live.",
      }}
      footer={
        <WizardFooter
          onBack={back}
          backLabel="Cancel"
          primaryLabel={saving ? "Saving…" : "Save Changes"}
          onPrimary={handleSave}
          primaryDisabled={saving || !form}
        />
      }
    >
      {!form ? (
        <p className="py-16 text-center text-sm text-white/60">{loadFailed ? "This campaign could not be found." : "Loading campaign…"}</p>
      ) : (
        <SectionCard title="Campaign information" relaxed>
          <Input
            label="Campaign name"
            required
            name="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder={isTournament ? "e.g. Ballhawks: Game Day Fund" : "e.g. Boys Basketball: New Uniforms"}
            maxLength={NAME_MAX}
            counterInLabel
            error={errors.name}
            labelClassName={FIELD_LABEL}
          />
          {isTournament ? (
            // A tournament campaign's team can't change once created.
            <div className="flex flex-col gap-2 text-white">
              <span className="text-base font-medium leading-6">Team</span>
              <span className="text-sm leading-5 text-white/80">
                {tournamentTeam
                  ? [tournamentTeam.name, tournamentTeam.division?.name, tournamentTeam.event.name].filter(Boolean).join(" · ")
                  : "—"}
              </span>
            </div>
          ) : (
            <Select
              // Figma 15.5: the team can be changed while editing, so it isn't marked required there.
              label="Team"
              name="teamId"
              value={form.teamId}
              onChange={(e) => update("teamId", e.target.value)}
              options={teamOptions}
              placeholder="Select team"
              error={errors.teamId}
              labelClassName={FIELD_LABEL}
            />
          )}
          <Input
            label="Goal amount"
            required
            name="goal"
            // Shown as "$5,000"; kept as plain digits ("5000").
            value={moneyDisplay(form.goal)}
            onChange={(e) => {
              const v = typedAmount(e.target.value);
              if (v !== null) update("goal", v);
            }}
            placeholder="$0.00"
            error={errors.goal}
            labelClassName={FIELD_LABEL}
            inputMode="decimal"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DateField
              label="Start date"
              required
              name="startDate"
              value={form.startDate}
              onChange={(v) => update("startDate", v)}
              placeholder="Select date"
              iconSize={24}
              error={errors.startDate}
              // A campaign starts when it is created; the date can't be moved afterwards.
              disabled
            />
            <DateField
              label="End date"
              required
              name="endDate"
              value={form.endDate}
              min={form.startDate || undefined}
              onChange={(v) => update("endDate", v)}
              placeholder="Select date"
              iconSize={24}
              error={errors.endDate}
            />
          </div>
          <Textarea
            label="Description (optional)"
            name="description"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Help our team cover tournament entry fees, travel and meals this season."
            maxLength={DESCRIPTION_MAX}
            counterInLabel
            plainCounter
            labelClassName="leading-6"
            fieldClassName="h-[120px]"
            error={errors.description}
          />
        </SectionCard>
      )}
    </FormPage>
  );
}
