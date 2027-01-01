"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BackLink from "@/components/common/back-link";
import InfoCard from "@/components/common/info-card";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import WizardFooter from "@/components/common/wizard-footer";
import DeleteGameModal from "@/components/organization/schedule/delete-game-modal";
import CopiedBanner from "@/components/common/copied-banner";
import DateTimeCard from "@/components/organization/schedule/game-form-page/date-time-card";
import {
  createBody,
  EMPTY_FORM,
  formFromGame,
  modeCopy,
  remapsOpponent,
  updateBody,
  type GameForm,
  type GameFormMode,
} from "@/components/organization/schedule/game-form-page/form";
import GameDetailsCard from "@/components/organization/schedule/game-form-page/game-details-card";
import GamePreview from "@/components/organization/schedule/game-form-page/game-preview";
import LocationCard from "@/components/organization/schedule/game-form-page/location-card";
import OpponentLogoCard from "@/components/organization/schedule/game-form-page/opponent-logo-card";
import { gameFormSchema } from "@/components/organization/schedule/game-form-page/schema";
import useTeamMatch from "@/components/organization/schedule/game-form-page/use-team-match";
import { schoolCardSide } from "@/components/organization/schedule/school-card-name";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { ScheduleItem, ScheduleItemResponse, ScheduleOpponent } from "@/utils/types/schedule";
import { validateAndSetErrors } from "@/utils/validation";

interface GameFormPageProps {
  mode: GameFormMode;
  // The game to edit or duplicate (not used to add one).
  gameId?: string;
}

// A file goes as multipart (the API's "opponentLogo" field), like the old Add / Edit game modal.
function multipart(fields: Record<string, string | boolean>, logo: File): Record<string, unknown> {
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => fd.append(key, String(value)));
  fd.append("opponentLogo", logo);
  return fd as unknown as Record<string, unknown>;
}
const MULTIPART = { "Content-Type": "multipart/form-data" };

// Schedule → Add / Edit / Duplicate game (redesign 2.4 and 2.6): a full page in place of the old modal, with
// Game details, Date & time, Location and Opponent logo on the left, a live preview and "What happens next?"
// on the right, and a sticky Cancel · (Delete game) · Save footer. A duplicate is saved as a new game.
export default function GameFormPage({ mode, gameId }: GameFormPageProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const orgSide = schoolCardSide(savedSchool);
  const needsGame = mode !== "add";

  const [original, setOriginal] = useState<ScheduleItem | null>(null);
  const [loading, setLoading] = useState(needsGame);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState<GameForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // A newly picked logo (and its preview URL, owned by FileUpload), and whether the saved one was removed.
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!needsGame || !gameId) return;
    let active = true;
    (async () => {
      const res = await apiCall<ScheduleItemResponse>({ endpoint: routes.api.getSchedule(gameId), method: "GET" });
      if (!active) return;
      const game = res.success ? res.data?.data?.[0] : undefined;
      if (game) {
        setOriginal(game);
        setForm(formFromGame(game, mode));
      } else {
        setLoadError(res.message || "This game couldn't be loaded.");
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [gameId, mode, needsGame]);

  const copy = modeCopy(mode, original);
  const backToSchedule = () => router.push(routes.ui.schedule);

  const setField = <K extends keyof GameForm>(field: K, value: GameForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // The end time is checked against the start, and all-day drops both times.
    const cleared: string[] =
      field === "isAllDay" ? ["startTime", "endTime"] : field === "startTime" ? ["startTime", "endTime"] : [field];
    if (cleared.some((key) => errors[key])) {
      setErrors((prev) => ({ ...prev, ...Object.fromEntries(cleared.map((key) => [key, ""])) }));
    }
  };

  // Typing makes the opponent free text again; picking an organisation links it (its name fills the field).
  const setOpponent = (opponent: string, opponentSchool: GameForm["opponentSchool"]) => {
    setForm((prev) => ({ ...prev, opponent, opponentSchool }));
    if (errors.opponent) setErrors((prev) => ({ ...prev, opponent: "" }));
  };
  const pickOpponent = (school: ScheduleOpponent) =>
    setOpponent(school.name, { id: school.id, name: school.name, logoUrl: school.logoUrl });

  const match = useTeamMatch({
    opponentSchoolId: form.opponentSchool?.id ?? null,
    sports: form.sports,
    level: form.level,
    gender: form.gender,
  });

  const pickLogo = (file: File, url: string | null) => {
    setLogoFile(file);
    setLogoPreview(url);
  };
  // The trash icon drops a newly picked file first (back to the saved logo), then the saved logo itself.
  const clearLogo = () => {
    if (logoFile) {
      setLogoFile(null);
      setLogoPreview(null);
    } else {
      setLogoRemoved(true);
    }
  };

  // Whether saving writes a new opponent link: the backend then sets the logo to the opponent team's (an uploaded
  // file still wins). Turning a linked game into a typed opponent clears the linked logo.
  const writesLink = mode === "edit" ? remapsOpponent(form, original) : Boolean(form.opponentSchool);
  const unlinks = mode === "edit" && Boolean(original?.opponentSchool) && !form.opponentSchool;
  // Only an edit keeps the saved logo. A duplicate starts without one: the API returns a short-lived signed
  // link, and two games sharing one file would lose it when either is deleted.
  const savedLogo = mode === "edit" && !logoRemoved && !writesLink && !unlinks ? original?.opponentLogoUrl : null;
  const linkedLogo = writesLink
    ? (match.state === "ok" ? match.teams.opponentTeam.logoUrl : null) ?? form.opponentSchool?.logoUrl
    : null;

  const saveNew = async () => {
    const body = createBody(form, mode === "duplicate" ? original : null);
    const res = await apiCall<ScheduleItemResponse>({
      endpoint: routes.api.createSchedule,
      method: "POST",
      data: logoFile ? multipart(body, logoFile) : body,
      headers: logoFile ? MULTIPART : undefined,
      showSuccessToast: true,
      successMessage: copy.saved,
    });
    return res.success;
  };

  // Fields as JSON (so an emptied field can be cleared with null), then a new logo as multipart.
  const saveEdit = async (id: string) => {
    const body = updateBody(form, original);
    if (logoRemoved && !logoFile) body.opponentLogoUrl = null;
    const res = await apiCall<ScheduleItemResponse>({
      endpoint: routes.api.updateSchedule(id),
      method: "PATCH",
      data: body,
      showSuccessToast: !logoFile,
      successMessage: copy.saved,
    });
    if (!res.success || !logoFile) return res.success;
    const logoRes = await apiCall<ScheduleItemResponse>({
      endpoint: routes.api.updateSchedule(id),
      method: "PATCH",
      data: multipart({}, logoFile),
      headers: MULTIPART,
      showSuccessToast: true,
      successMessage: copy.saved,
    });
    return logoRes.success;
  };

  const handleSave = async () => {
    if (!(await validateAndSetErrors(gameFormSchema, form, setErrors))) return;
    setSaving(true);
    const ok = mode === "edit" && original ? await saveEdit(original.id) : await saveNew();
    setSaving(false);
    if (ok) backToSchedule();
  };

  return (
    // 80px under the page for the fixed footer, so the last card ends 48px above it as in Figma.
    <div className="flex flex-col gap-10 pb-20">
      <BackLink href={routes.ui.schedule} label="Back to Schedule" />
      <PageHeading
        title={copy.title}
        // A duplicate names the original game, so its line waits for it.
        description={mode === "duplicate" && !original ? undefined : copy.description}
        descriptionClassName="leading-6 max-w-none"
      />

      {loading ? (
        <Loader />
      ) : loadError ? (
        <p className="text-base text-white/70">{loadError}</p>
      ) : (
        <>
          {mode === "duplicate" && (
            <CopiedBanner
              title="All details are copied from the original game"
              description="Check the date, start time and home / away before you create it. The original game stays unchanged."
            />
          )}

          {/* Figma: the 736px form column and the 348px side column, 40px apart. At 1440px that is 4px more than the
              content width, and Figma lets the side column run past the edge rather than narrow the form. The
              breakpoint is written in rem (90rem = 1440px) so Tailwind sorts it after `xl`. */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_348px] min-[90rem]:grid-cols-[minmax(736px,1fr)_348px] gap-10 items-start">
            <div className="min-w-0 flex flex-col gap-10">
              <GameDetailsCard
                form={form}
                errors={errors}
                onChange={setField}
                onOpponentType={(text) => setOpponent(text, null)}
                onOpponentPick={pickOpponent}
                ownSchoolId={savedSchool?.id}
                match={match}
              />
              <DateTimeCard
                form={form}
                errors={errors}
                onChange={setField}
                onAllDayChange={(isAllDay) => setField("isAllDay", isAllDay)}
                highlightDate={mode === "duplicate"}
              />
              <LocationCard form={form} errors={errors} onChange={setField} />
              <OpponentLogoCard existingUrl={savedLogo} onFile={pickLogo} onClear={clearLogo} />
            </div>

            <div className="min-w-0 flex flex-col gap-10">
              <GamePreview
                form={form}
                orgName={orgSide.name}
                orgTitle={orgSide.title}
                orgLogoUrl={savedSchool?.logoUrl}
                opponentLogoUrl={logoPreview ?? savedLogo ?? linkedLogo}
              />
              <InfoCard title="What Happens Next?">{copy.next}</InfoCard>
            </div>
          </div>

          <WizardFooter
            onBack={backToSchedule}
            backLabel="Cancel"
            // Figma: Cancel 24px in from each side, and Delete game's 48px frame starting 8px inside Cancel's
            // right edge (so its trash icon sits 4px after it), hence -24px against the 16px gap.
            backClassName={cn("px-6", mode === "edit" && "sm:-mr-6")}
            destructiveLabel={mode === "edit" ? "Delete Game" : undefined}
            onDestructive={mode === "edit" ? () => setConfirmDelete(true) : undefined}
            primaryLabel={saving ? "Saving…" : copy.primary}
            onPrimary={handleSave}
            primaryDisabled={saving}
          />

          {mode === "edit" && (
            <DeleteGameModal
              game={confirmDelete ? original : null}
              onClose={() => setConfirmDelete(false)}
              onDeleted={backToSchedule}
            />
          )}
        </>
      )}
    </div>
  );
}
