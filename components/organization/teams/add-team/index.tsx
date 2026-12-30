"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import OrgCrest from "@/components/common/org-crest";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Mars } from "lucide-react";
import toast from "react-hot-toast";
import CopiedBanner from "@/components/common/copied-banner";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import WizardFooter from "@/components/common/wizard-footer";
import { TEAM_GENDER_OPTIONS, TEAM_LEVEL_OPTIONS, TEAM_SEASON_OPTIONS, withCurrent } from "@/components/organization/teams/team-options";
import { findTeam, useOrgTeams, type Department, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import AthletesTab from "@/components/organization/teams/add-team/athletes-tab";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { addTeamSchema } from "@/components/organization/teams/add-team/schema";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

const TABS = ["Team Info", "Staff", "Athletes", "Settings"] as const;
type Tab = (typeof TABS)[number];

const INITIAL_FORM = {
  teamName: "",
  level: "",
  sport: "",
  gender: "",
  season: "",
};
type Form = typeof INITIAL_FORM;

const LABEL = "text-white text-sm font-medium";

// Duplicate team: the team being copied and its sport.
interface DuplicateSource {
  team: DepartmentTeam;
  sport: string;
}

interface AddTeamFormProps {
  departments: Department[];
  source?: DuplicateSource;
}

// A copy starts from the original's name, activity, level, gender and season. The name gets " (Copy)": the backend refuses
// a second team with the same name in one sport.
const formFrom = (source?: DuplicateSource): Form =>
  source
    ? { teamName: `${source.team.name} (Copy)`, sport: source.sport, level: source.team.level ?? "", gender: source.team.gender ?? "", season: source.team.season ?? "" }
    : INITIAL_FORM;

function AddTeamForm({ departments, source }: AddTeamFormProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [tab, setTab] = useState<Tab>("Team Info");
  const [form, setForm] = useState<Form>(() => formFrom(source));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set =
    (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    };

  const handleSaveContinue = async () => {
    if (tab !== "Team Info") {
      toast("Coming soon.");
      return;
    }
    if (!(await validateAndSetErrors(addTeamSchema, form, setErrors))) return;
    setSaving(true);
    // apiCall toasts a refusal, e.g. 409 "A team with this name already exists in this sport".
    const result = await apiCall({
      endpoint: routes.api.orgTeams,
      method: "POST",
      data: {
        sport: form.sport,
        name: form.teamName.trim(),
        level: form.level,
        gender: form.gender,
        ...(form.season && { season: form.season }),
      },
      showSuccessToast: true,
      successMessage: "Team created",
    });
    setSaving(false);
    if (!result.success) return;
    // Back to the Teams list; the new team is opened from there.
    router.push(routes.ui.teams);
  };

  // The org's own sports. A copied level or gender outside the lists still shows as an option.
  const sportOptions = departments.map((d) => ({ label: d.name, value: d.name }));
  const levelOptions = withCurrent(TEAM_LEVEL_OPTIONS, source?.team.level);
  const genderOptions = withCurrent(TEAM_GENDER_OPTIONS, source?.team.gender);
  const seasonOptions = withCurrent(TEAM_SEASON_OPTIONS, source?.team.season);

  // The summary follows the form as it's filled in; the school name only stands in until a team name is typed.
  const summaryTitle = form.teamName.trim() || savedSchool?.name || "Your Team";
  const summaryDetails = [form.level, form.gender].filter(Boolean);
  // The picked activity's own icon (as on the Teams table); the generic ball until one is picked.
  const activityIcon = form.sport ? sportRowIcon(form.sport) : "/icons/icon-dribbble.svg";

  return (
    <div className="flex flex-col gap-10 pb-24">
      {/* Title */}
      <div className="flex flex-col gap-4">
        <Link
          href={routes.ui.teams}
          className="self-start flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Teams
        </Link>
        <div className="flex flex-col gap-2">
          <h2 className="font-display font-black text-[32px] sm:text-[40px] lg:text-[56px] uppercase text-white leading-none">
            {source ? "Duplicate Team" : "Add Team"}
          </h2>
          <p className="text-base text-white/80">
            {source
              ? `A copy of ${source.team.name}. Check the name, level, gender and season, then create the new team.`
              : "Create a new team and add team details, assign staff, and configure team settings."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,638fr)_minmax(0,446fr)] gap-6 lg:gap-10 items-start">
        {/* Form column */}
        <div className="flex flex-col gap-6">
          {source && (
            <CopiedBanner
              title="Team details are copied from the original team"
              description="Rename the copy if you like. Staff, players and parents aren't copied, and the original team stays unchanged."
            />
          )}
          <SectionCard>
            {/* Tabs */}
            <div role="tablist" className="flex items-end gap-1 sm:gap-2 border-b border-border-divider">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    "relative px-1 max-sm:flex-auto sm:px-4 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                    tab === t ? "text-white" : "text-white/70 hover:text-white"
                  )}
                >
                  {t}
                  {tab === t && (
                    <span
                      className="absolute left-0 right-0 -bottom-px h-0.5 rounded-full"
                      style={{ background: "var(--gradient-cta)" }}
                    />
                  )}
                </button>
              ))}
            </div>

            {tab === "Team Info" ? (
              <div className="flex flex-col gap-6">
                <h3 className="font-display font-black text-xl lg:text-2xl uppercase text-white leading-tight">
                  Basic Information
                </h3>
                <Input label="Team Name" name="teamName" value={form.teamName} onChange={set("teamName")} placeholder="Twin Lakes Boys Basketball" error={errors.teamName} labelClassName={LABEL} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Select label="Level" name="level" value={form.level} onChange={set("level")} options={levelOptions} placeholder="Select level" error={errors.level} labelClassName={LABEL} />
                  <Select label="Activity" name="sport" value={form.sport} onChange={set("sport")} options={sportOptions} placeholder={departments.length ? "Select activity" : "Add an activity on the Teams page first"} icon={<Image src={activityIcon} alt="" width={20} height={20} className="w-5 h-5 invert" />} error={errors.sport} labelClassName={LABEL} />
                  <Select label="Gender" name="gender" value={form.gender} onChange={set("gender")} options={genderOptions} placeholder="Select gender" icon={<Mars className="w-5 h-5" />} error={errors.gender} labelClassName={LABEL} />
                  <Select label="Season" name="season" value={form.season} onChange={set("season")} options={seasonOptions} placeholder="Select season" labelClassName={LABEL} />
                </div>
              </div>
            ) : tab === "Athletes" ? (
              <AthletesTab />
            ) : (
              <p className="py-12 text-center text-sm text-white/60">{tab} — coming soon.</p>
            )}
          </SectionCard>

        </div>

        {/* Summary */}
        <SectionCard>
          <h3 className="font-display font-black text-xl lg:text-2xl uppercase text-white leading-tight">
            Summary
          </h3>
          <div className="relative overflow-hidden rounded-[8px] min-h-[184px] p-4 flex flex-col justify-between gap-6 bg-teal">
            <Image
              src="/images/preview-hero.png"
              alt=""
              aria-hidden
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover opacity-30 mix-blend-luminosity"
            />
            <OrgCrest size={64} className="relative border-white/60" />
            <p className="relative font-display font-black text-[32px] lg:text-[40px] uppercase text-white leading-[1.05] wrap-break-word">
              {summaryTitle}
            </p>
            <div className="relative flex flex-wrap items-center gap-2 pt-3 border-t border-white/20 text-xs text-white">
              <Image src={activityIcon} alt="" width={16} height={16} />
              {form.sport || "Activity"}
              {summaryDetails.map((detail) => (
                <span key={detail} className="flex items-center gap-2">
                  <span aria-hidden className="size-1 rounded-full bg-white/60" />
                  {detail}
                </span>
              ))}
            </div>
          </div>
          <div className="h-px bg-border-divider" />
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-white">
              <Info className="w-4 h-4" />
              Information
            </span>
            <span className="pl-6 text-xs text-white/60">
              You can edit all team information after the team is created.
            </span>
          </div>
        </SectionCard>
      </div>

      <WizardFooter
        onBack={() => router.push(routes.ui.teams)}
        backLabel="Cancel"
        primaryLabel={saving ? "Creating…" : "Create Team"}
        onPrimary={handleSaveContinue}
        primaryDisabled={saving}
      />
    </div>
  );
}

interface AddTeamPageProps {
  // Duplicate team: the id of the team to copy.
  duplicateOf?: string;
}

// Add Team, or Duplicate team (Schedule's Duplicate game, for teams): the Add Team form started from another
// team's name, activity, level and gender, and created with the same POST. Only the team is copied, not its people:
// adding staff or parents sends invite emails, so copying them would email everyone again.
export default function AddTeamPage({ duplicateOf }: AddTeamPageProps) {
  const router = useRouter();
  const { departments, loading } = useOrgTeams();
  // A tournament doesn't add teams of its own: opened directly, send it back to Teams.
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  useEffect(() => {
    if (isTournament) router.replace(routes.ui.teams);
  }, [isTournament, router]);

  if (!duplicateOf) return <AddTeamForm departments={departments} />;
  const found = findTeam(departments, duplicateOf);
  if (!found) {
    return (
      <p className="py-16 text-center text-sm text-white/60">{loading ? "Loading team…" : "This team could not be found."}</p>
    );
  }
  return <AddTeamForm departments={departments} source={{ team: found.team, sport: found.department.name }} />;
}
