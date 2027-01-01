"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import WizardFooter from "@/components/common/wizard-footer";
import CampaignStepper from "@/components/organization/fundraising/create-campaign/campaign-stepper";
import {
  INITIAL_WIZARD,
  NEW_CHALLENGE,
  NEW_PLEDGE,
  STEPS,
  endOfDay,
  type WizardForm,
} from "@/components/organization/fundraising/create-campaign/data";
import EditCampaign from "@/components/organization/fundraising/create-campaign/edit-campaign";
import {
  addOnsStepSchema,
  goalStepSchema,
  purposeStepSchema,
  saveCampaignSchema,
  storyStepSchema,
} from "@/components/organization/fundraising/create-campaign/schema";
import StepAddOns from "@/components/organization/fundraising/create-campaign/step-add-ons";
import StepGoal from "@/components/organization/fundraising/create-campaign/step-goal";
import StepPurpose from "@/components/organization/fundraising/create-campaign/step-purpose";
import StepReview from "@/components/organization/fundraising/create-campaign/step-review";
import StepStory from "@/components/organization/fundraising/create-campaign/step-story";
import WizardPage from "@/components/organization/fundraising/create-campaign/wizard-page";
import { useEventTeams } from "@/components/organization/fundraising/use-event-teams";
import { findTeam, useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { CreateCampaignPayload } from "@/utils/types/campaign";
import { validateAndSetErrors, validateForm } from "@/utils/validation";

const LAST = STEPS.length - 1;

// The fields each step asks for, to open the first step with a problem when a save is refused.
const STEP_FIELDS: (keyof WizardForm)[][] = [
  ["purpose", "name", "teamId", "fanHubTeamId"],
  ["goal", "startDate", "endDate", "playerGoal"],
  ["description", "photoName"],
];

interface CreateCampaignWizardProps {
  // Tournament: the team to start the new campaign with (from a team's "Create donation"); a school team otherwise.
  initialTeamId?: string;
}

// Figma 15.4a–e Create campaign: Purpose → Goal → Story → Add-ons → Review, then Publish (live) or Save As Draft (only
// the organisation sees it) from any step. Moving between steps calls no API.
function CreateCampaignWizard({ initialTeamId }: CreateCampaignWizardProps) {
  const router = useRouter();
  // A tournament raises for one team of an event (the event shared with the other pages); a school for one of its teams.
  const isTournament = orgKindOf(useAuth().org) === "tournament";
  const { departments, teams } = useOrgTeams(!isTournament);
  const { event, setEvent } = useSelectedEvent();
  const { teams: eventTeams, loading: teamsLoading } = useEventTeams(isTournament ? (event?.id ?? "") : "");
  const [form, setForm] = useState<WizardForm>(() => ({ ...INITIAL_WIZARD, teamId: initialTeamId ?? "", fanHubTeamId: initialTeamId ?? "" }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<"DRAFT" | "ACTIVE" | null>(null);

  const update = <K extends keyof WizardForm>(key: K, value: WizardForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // A field's error, or any error under it (e.g. statPledges[0].min once the stats change).
    setErrors((prev) => {
      const k = String(key);
      const stale = Object.keys(prev).filter((e) => prev[e] && (e === k || e.startsWith(`${k}[`)));
      if (!stale.length) return prev;
      const next = { ...prev };
      stale.forEach((e) => delete next[e]);
      return next;
    });
  };

  // School: its teams. Tournament: the event's divisions (from its teams) and the picked division's teams.
  const teamOptions = teams.map((t) => ({ label: `${t.name} · ${t.sport}`, value: t.id }));
  const divisionOptions = [
    { label: "All divisions", value: "" },
    ...[...new Map(eventTeams.filter((t) => t.division).map((t) => [t.division!.id, t.division!.name ?? "Division"])).entries()].map(
      ([value, label]) => ({ label, value })
    ),
  ];
  const teamPickOptions = eventTeams
    .filter((t) => !form.divisionId || t.division?.id === form.divisionId)
    .map((t) => ({
      label: [t.name, t.division?.name, t.activeCampaignCount ? `${t.activeCampaignCount} active` : null].filter(Boolean).join(" · "),
      value: t.id,
    }));

  // The picked team: its name for the review, its photo and its roster size.
  const schoolTeam = isTournament ? undefined : findTeam(departments, form.teamId)?.team;
  const eventTeam = isTournament ? eventTeams.find((t) => t.id === form.fanHubTeamId) : undefined;
  const teamLabel = isTournament
    ? eventTeam
      ? [eventTeam.name, eventTeam.division?.name, event?.name].filter(Boolean).join(" · ")
      : ""
    : (schoolTeam?.name ?? "");

  // What the add-ons schema checks: only the stats and games picked, in order.
  const addOnsData = () => ({
    statOn: form.statOn,
    stats: form.stats,
    statPledges: form.statOn ? form.stats.map((s) => form.statPledges[s] ?? NEW_PLEDGE) : [],
    arcadeOn: form.arcadeOn,
    games: form.games,
    challenges: form.arcadeOn ? form.games.map((g) => form.challenges[g] ?? NEW_CHALLENGE) : [],
  });

  const stepValid = (i: number) => {
    if (i === 0) return validateAndSetErrors(purposeStepSchema(isTournament), form, setErrors);
    if (i === 1) return validateAndSetErrors(goalStepSchema, form, setErrors);
    if (i === 2) return validateAndSetErrors(storyStepSchema, form, setErrors);
    if (i === 3) return validateAndSetErrors(addOnsStepSchema, addOnsData(), setErrors);
    return Promise.resolve(true);
  };

  // The content scrolls inside the layout's <main>, not the window.
  const goTo = (i: number) => {
    setStep(i);
    document.querySelector("main")?.scrollTo({ top: 0 });
  };

  const back = () => router.push(routes.ui.fundraising);

  const next = async () => {
    if (!(await stepValid(step))) return;
    // Clears what a switched option left behind (e.g. a photo error after going back to the team photo).
    setErrors({});
    goTo(step + 1);
  };

  // A live campaign (Publish, after every step is checked) notifies the followers; a draft needs only what the API
  // needs. Either way, a problem opens the step it is on. Only the fields the API takes are sent.
  const save = async (status: "DRAFT" | "ACTIVE") => {
    if (status === "ACTIVE") {
      for (let i = 0; i < LAST; i++) {
        if (!(await stepValid(i))) return goTo(i);
      }
    }
    const problems = await validateForm(saveCampaignSchema(isTournament), form);
    if (Object.keys(problems).length) {
      setErrors(problems);
      const first = STEP_FIELDS.findIndex((fields) => fields.some((f) => problems[f]));
      return goTo(first === -1 ? 0 : first);
    }

    const description = form.description.trim();
    const payload: CreateCampaignPayload = {
      title: form.name.trim(),
      goalAmount: Number(form.goal),
      endDate: endOfDay(form.endDate),
      ...(isTournament ? { eventId: event?.id, fanHubTeamId: form.fanHubTeamId } : { teamId: form.teamId }),
      status,
      ...(description && { description }),
    };

    setSubmitting(status);
    const { success } = await apiCall({
      // A tournament team campaign has its own create endpoint.
      endpoint: isTournament ? routes.api.tournamentCampaigns : routes.api.campaigns,
      method: "POST",
      data: { ...payload },
      showSuccessToast: true,
      successMessage: status === "DRAFT" ? "Draft saved" : "Campaign published",
    });
    setSubmitting(null);
    if (success) back();
  };

  const current = STEPS[step];
  const formSteps = [
    <StepPurpose
      key="purpose"
      form={form}
      errors={errors}
      update={update}
      isTournament={isTournament}
      teamOptions={teamOptions}
      tournament={{
        event,
        onEventChange: (id, name) => {
          setEvent(id ? { id, name } : null);
          // Teams belong to one event.
          update("divisionId", "");
          update("fanHubTeamId", "");
        },
        divisionOptions,
        teamOptions: teamPickOptions,
        teamsLoading,
      }}
    />,
    <StepGoal key="goal" form={form} errors={errors} update={update} rosterSize={schoolTeam?.athleteCount} />,
    <StepStory key="story" form={form} errors={errors} update={update} teamPhotoUrl={schoolTeam?.logoUrl ?? null} />,
    <StepAddOns key="add-ons" form={form} errors={errors} update={update} />,
  ];

  return (
    <WizardPage
      stepper={<CampaignStepper steps={STEPS} current={step} />}
      title={current.heading}
      description={current.description}
      info={{ title: "What happens next?", body: current.info }}
      footer={
        <WizardFooter
          onBack={step === 0 ? back : () => goTo(step - 1)}
          backLabel={step === 0 ? "Cancel" : "Back"}
          secondaryLabel={submitting === "DRAFT" ? "Saving…" : "Save As Draft"}
          secondaryVariant="glass"
          onSecondary={() => void save("DRAFT")}
          secondaryDisabled={!!submitting}
          primaryLabel={step === LAST ? (submitting === "ACTIVE" ? "Publishing…" : "Publish Campaign") : "Next"}
          onPrimary={step === LAST ? () => void save("ACTIVE") : () => void next()}
          primaryDisabled={!!submitting}
        />
      }
    >
      {/* Every form step stays mounted (the others only hidden), so a picked photo and half-typed answers survive Back. */}
      {formSteps.map((content, i) => (
        <div key={i} className={i === step ? "contents" : "hidden"}>
          {content}
        </div>
      ))}
      {step === LAST && (
        <StepReview form={form} teamLabel={teamLabel} rosterSize={schoolTeam?.athleteCount} onEdit={goTo} />
      )}
    </WizardPage>
  );
}

interface CreateCampaignPageProps {
  // Set to edit that campaign instead of creating one.
  campaignId?: string;
  // Create: the team to start with (from ?team=).
  initialTeamId?: string;
}

// /fundraising/create (the wizard) and /fundraising/{id}/edit (Figma 15.5).
export default function CreateCampaignPage({ campaignId, initialTeamId }: CreateCampaignPageProps) {
  return campaignId ? <EditCampaign campaignId={campaignId} /> : <CreateCampaignWizard initialTeamId={initialTeamId} />;
}
