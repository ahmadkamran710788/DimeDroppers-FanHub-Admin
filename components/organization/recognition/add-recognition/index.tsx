"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import InfoCard from "@/components/common/info-card";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import StepIndicator from "@/components/common/step-indicator";
import WizardFooter from "@/components/common/wizard-footer";
import type { MediaGame } from "@/components/organization/media/data";
import CustomizeStep, { type CustomizeForm } from "@/components/organization/recognition/add-recognition/customize-step";
import { customizeRecognitionSchema } from "@/components/organization/recognition/add-recognition/schema";
import TemplateStep from "@/components/organization/recognition/add-recognition/template-step";
import type { PickedTeam } from "@/components/organization/recognition/add-recognition/team-field";
import { useGamePeople, type PeopleSource } from "@/components/organization/recognition/add-recognition/use-game-people";
import WhoStep, { type Audience } from "@/components/organization/recognition/add-recognition/who-step";
import type { PlayerRecognition, PlayerTemplate } from "@/components/organization/recognition/player-card";
import { DEFAULT_CARD_HEX, HEX_COLOR } from "@/components/organization/recognition/add-recognition/data";
import FanAppCard, { type FanAppCardData } from "@/components/organization/recognition/fan-app-card";
import { shortDate } from "@/components/organization/recognition/post-card";
import { badgeKeyOf, badgeLabelOf, cardOf, playerTemplateOf, roleLabelOf, templateKeyOf } from "@/components/organization/recognition/recognition-api";
import apiCall from "@/utils/api-call";
import {
  isPlayerRecognition,
  type PlayerRecognitionRow,
  type Recognition,
  type RecognitionBody,
  type RecognitionStatus,
} from "@/utils/types/recognition";
import type { RecognitionTemplate } from "@/components/organization/recognition/recognitions-data";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";

const STEPS = ["who", "template", "details"] as const;
type Step = (typeof STEPS)[number];

const INITIAL_FORM: CustomizeForm = {
  gameId: "",
  teamId: "",
  side: "",
  playerId: "",
  message: "",
  giverId: "",
  period: "",
};

// One side of a school game: that team's roster by its schoolTeamId (the schedule's teamId or
// opponentSchoolTeamId); nobody when the side has no team in Fan Hub.
const schoolSourceOf = (game: MediaGame, side: "home" | "away"): PeopleSource => {
  const schoolTeamId = game.schoolTeamIds?.[side];
  return schoolTeamId ? { key: `${game.id}:${schoolTeamId}`, schoolTeamId } : { key: `${game.id}:${side}`, teams: [] };
};

// "2026-10" → "October 2026".
const monthLabel = (period: string) => {
  const [y, m] = period.split("-").map(Number);
  return y && m ? new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "";
};

// The live preview's card (Figma 14.3c): "#12 · Basketball · vs Sparks · Jan 8" under the name on a Game card,
// the school (or team) instead of the game on a Profile card.
const fanCardOf = (
  d: PlayerRecognition,
  template: PlayerTemplate,
  hex: string,
  pending?: FanAppCardData["pending"]
): FanAppCardData => {
  const p = d.player;
  const where =
    template === "Profile"
      ? [p.school ?? p.team]
      : d.game
        ? [d.game.opponent ? `vs ${d.game.opponent}` : `${d.game.home.name} vs ${d.game.away.name}`, shortDate(d.game.date)]
        : [];
  return {
    badge: d.badge,
    name: p.name,
    details: [p.number !== undefined && `#${p.number}`, p.sport, ...where].filter(Boolean).join(" · "),
    period: d.period ? monthLabel(d.period) : undefined,
    photo: p.photo,
    bio: d.description,
    giver: { name: d.recognizedBy?.name ?? "Recognized by", role: d.recognizedBy?.role ?? "" },
    hex,
    pending,
  };
};

// Add Recognition wizard: pick who to recognize, then a player template (the donor and sponsor ones are shown, made automatically),
// then write the details with a live preview. With `editId` it edits that recognition: it opens on Details,
// filled from GET /recognitions/:id, keeps its game and people unless the admin changes them, and saves with
// a full PATCH.
export default function AddRecognitionPage({ editId }: { editId?: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(editId ? "details" : "who");
  // The recognition being edited, once loaded; null while loading or when adding.
  const [original, setOriginal] = useState<PlayerRecognitionRow | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // A donor or sponsor card opened here: the backend makes those and they can't be edited.
  const [automatic, setAutomatic] = useState(false);
  // Editing keeps the recognition's game and people until "Change" is pressed.
  const [keepPeople, setKeepPeople] = useState(true);
  const [audience, setAudience] = useState<Audience | "">("");
  const [audienceError, setAudienceError] = useState("");
  // The award badge, picked in Details.
  const [badge, setBadge] = useState<RecognitionTemplate>("Hustle");
  // The card colour picked in Details (hexColor, #RRGGBB).
  const [color, setColor] = useState(DEFAULT_CARD_HEX);
  const [playerTemplate, setPlayerTemplate] = useState<PlayerTemplate>("Game");
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  // A tournament's recognition belongs to an event: the one picked in the shared event picker (Details).
  const { event: selectedEvent } = useSelectedEvent();
  // Details: the game ("Game" template) or the tournament team ("Profile" template) the people come from.
  const [game, setGame] = useState<MediaGame | null>(null);
  const [team, setTeam] = useState<PickedTeam | null>(null);
  const [form, setForm] = useState<CustomizeForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!editId) return;
    let cancelled = false;
    apiCall<{ data: Recognition[] }>({ endpoint: routes.api.recognition(editId), method: "GET" }).then((result) => {
      if (cancelled) return;
      const r = result.success ? result.data?.data?.[0] : undefined;
      if (!r) return setLoadFailed(true);
      if (!isPlayerRecognition(r)) return setAutomatic(true);
      setOriginal(r);
      setAudience("Players");
      setPlayerTemplate(playerTemplateOf(r.template));
      setBadge(badgeLabelOf(r.awardBadge));
      if (r.hexColor && HEX_COLOR.test(r.hexColor)) setColor(r.hexColor.toUpperCase());
      setForm((prev) => ({ ...prev, message: r.description, period: r.period ?? "" }));
    });
    return () => {
      cancelled = true;
    };
  }, [editId]);

  // Kept while editing, as long as the template still matches what the recognition was made with.
  const kept = original && keepPeople && templateKeyOf(playerTemplate) === original.template ? original : null;

  const needsGame = playerTemplate !== "Profile";
  // "Profile" has no game: the team is picked instead (a tournament event team, or one of the school's teams).
  const needsTeam = !needsGame;
  // A school's "Game" template also picks one of the game's two teams.
  const needsSide = needsGame && !isTournament;
  // Whose players, staff and parents to list: a tournament game's two teams; for a school game, the side
  // picked (the school's roster, or nobody for the opponent); the picked tournament team; or the school roster.
  const source: PeopleSource | null = needsGame
    ? !game
      ? null
      : isTournament
        ? { key: game.id, teams: (game.teamIds ?? []).map((id, i) => ({ id, name: (i === 0 ? game.home : game.away).shortName })) }
        : form.side
          ? schoolSourceOf(game, form.side)
          : null
    : needsTeam
      ? team && (isTournament ? { key: team.id, teams: [team] } : { key: team.id, schoolTeamId: team.id })
      : null;
  const { players, givers, loading: peopleLoading } = useGamePeople(source);

  // A new game or team brings other people: the giver and player are picked again.
  const pickGame = (g: MediaGame) => {
    setGame(g);
    setForm((prev) => ({ ...prev, gameId: g.id, side: "", giverId: "", playerId: "" }));
    setErrors((prev) => ({ ...prev, gameId: "" }));
  };
  const pickTeam = (t: PickedTeam) => {
    setTeam(t);
    setForm((prev) => ({ ...prev, teamId: t.id, giverId: "", playerId: "" }));
    setErrors((prev) => ({ ...prev, teamId: "" }));
  };

  // Recognized By: a staff member (no parents), head coaches first; the first one until another is picked.
  const staff = givers
    .filter((p) => p.refType !== "ROSTER_PARENT" && p.role !== "Parent")
    .sort((a, b) => Number(/head coach/i.test(b.role)) - Number(/head coach/i.test(a.role)));
  const giver = staff.find((p) => p.id === form.giverId) ?? staff[0];
  // The giver only shouts out their own team's players.
  const teamPlayers = giver ? players.filter((p) => p.teamKey === giver.teamKey) : [];
  const player = teamPlayers.find((p) => p.id === form.playerId);
  // A school team's sport (its department), for the preview; the player list doesn't carry it.
  const { teams: orgTeams } = useOrgTeams(!isTournament);
  const sportOfTeam = (id?: string | null) => (id ? orgTeams.find((t) => t.id === id)?.sport || undefined : undefined);

  // "Athlete of the Month" is for a month: this month until another is picked.
  const isMonthBadge = badge === "Athlete of the Month";
  const shown = { ...form, giverId: giver?.id ?? "", period: form.period || new Date().toISOString().slice(0, 7) };

  const update = <K extends keyof CustomizeForm>(key: K, value: CustomizeForm[K]) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      // Another side of the game brings other people.
      ...(key === "side" && { giverId: "", playerId: "" }),
      // A giver from another team clears the player.
      ...(key === "giverId" && staff.find((p) => p.id === value)?.teamKey !== giver?.teamKey && { playerId: "" }),
    }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // The preview: the kept recognition's game and player, or what's picked so far (a placeholder where
  // nothing is yet); the badge and message as edited.
  const previewData: PlayerRecognition = kept
    ? (() => {
        const card = cardOf(kept, org?.name);
        // Older recognitions come back without a sport: their team's.
        const sport = card.player.sport ?? sportOfTeam(kept.teamId);
        return { ...card, player: { ...card.player, sport }, badge, description: form.message.trim() || "Your shout-out will appear here.", period: isMonthBadge ? shown.period : undefined };
      })()
    : {
    player: player
      ? {
          name: player.name,
          number: player.number,
          photo: player.photo,
          // The picked team's name (the roster's own label is a group like "Players").
          team: (form.side && game ? (game.teamNames?.[form.side] ?? game[form.side].shortName) : team?.name) ?? player.team,
          // The game's or picked team's sport, and the picked side's school (a school game; else the organisation).
          sport: sportOfTeam(needsGame ? (form.side && game ? game.schoolTeamIds?.[form.side] : null) : team?.id) ?? (needsGame ? game?.sport : team?.sport) ?? undefined,
          school: isTournament ? undefined : form.side && game ? game[form.side].shortName : org?.name,
        }
      : { name: "Select a player", team: team?.name ?? "" },
    game: game
      ? {
          date: game.start,
          home: { name: game.home.shortName, logo: game.home.logo },
          away: { name: game.away.shortName, logo: game.away.logo },
          // A school game: the side not picked is the opponent (its school, as on the published card).
          opponent: form.side ? (form.side === "home" ? game.away.shortName : game.home.shortName) : undefined,
        }
      : null,
    badge,
    description: form.message.trim() || "Your shout-out will appear here.",
    period: isMonthBadge ? shown.period : undefined,
    recognizedBy: giver ? { name: giver.name, role: giver.role, at: new Date().toISOString() } : undefined,
  };

  const index = STEPS.indexOf(step);
  const steps = [{ title: "Recognize" }, { title: "Template" }, { title: "Details" }];

  // A donor or a sponsor is thanked automatically: their template is only shown, and the wizard ends there.
  const automaticAudience = audience === "Donor" || audience === "Sponsor";

  const next = () => {
    if (step === "who") {
      if (!audience) return setAudienceError("Choose who you want to recognize");
      return setStep("template");
    }
    if (automaticAudience) return router.push(routes.ui.recognitionPosts);
    setStep("details");
  };

  const [saving, setSaving] = useState(false);
  // Creates the recognition (POST /fanhub/org/recognitions) and goes to Recognition Posts, where it shows as
  // its card. apiCall toasts the API's reason when it refuses (e.g. a player not on the giver's team).
  const save = async (status: RecognitionStatus) => {
    const rules = kept ? { needsGame: false, needsTeam: false, needsSide: false, needsPeople: false, needsPeriod: isMonthBadge } : { needsGame, needsTeam, needsSide, needsPeople: true, needsPeriod: isMonthBadge };
    if (!(await validateAndSetErrors(customizeRecognitionSchema(rules), shown, setErrors))) return;
    const template = templateKeyOf(playerTemplate);
    if (!template || (!kept && (!player || !giver))) return;
    const people = kept
      ? {
          recognizedBy: { type: kept.recognizedBy.type, id: kept.recognizedBy.id },
          player: { type: kept.player.type, id: kept.player.id },
          ...(kept.scheduleEventId && { scheduleEventId: kept.scheduleEventId }),
        }
      : {
          recognizedBy: { type: giver!.refType, id: giver!.id },
          player: { type: player!.refType, id: player!.id },
          ...(template === "PLAYER_GAME" && game && { scheduleEventId: game.id }),
        };
    // A tournament sends its event (the kept recognition's while editing); a school never does.
    const eventId = isTournament ? (kept?.eventId ?? selectedEvent?.id) : undefined;
    if (isTournament && !eventId) return toast.error("Pick the event first.");
    const body: RecognitionBody = {
      ...(eventId && { eventId }),
      category: "PLAYER",
      template,
      status,
      awardBadge: badgeKeyOf(badge),
      description: form.message.trim(),
      ...(isMonthBadge && { period: shown.period }),
      hexColor: color.toUpperCase(),
      ...people,
    };
    setSaving(true);
    // Editing replaces every field with PATCH; adding creates with POST.
    const result = await apiCall({
      endpoint: editId ? routes.api.recognition(editId) : routes.api.recognitions,
      method: editId ? "PATCH" : "POST",
      data: { ...body },
      showSuccessToast: true,
      successMessage: editId ? "Recognition updated" : status === "PUBLISHED" ? "Recognition published" : "Saved as draft",
    });
    setSaving(false);
    if (result.success) router.push(routes.ui.recognitionPosts);
  };

  const heading = {
    who: {
      title: editId ? "Edit Recognition" : "Add Recognition",
      description: "Give a shout-out to a player, coach or the whole team for one of your games.",
    },
    template: { title: "Choose a template", description: "Pick the look of your recognition. You'll write the details next." },
    details: {
      title: editId ? "Edit Recognition" : "Recognition details",
      description: `Fill in what the \u201c${playerTemplate}\u201d template shows. The preview on the right updates as you go.`,
    },
  }[step];

  // Figma's 348px side column beside the 736px form (wider screens keep the ratio). Figma spaces them 40px apart,
  // which overflows the 1120px content by 4px, so the gap is 36px here: both columns keep Figma's widths.
  const side = (content: ReactNode) => (
    <div className="w-full xl:w-[max(348px,calc((100%_-_36px)*348/1084))] shrink-0 xl:sticky xl:top-6">{content}</div>
  );

  return (
    // Room under the cards for the fixed 80px action bar.
    <div className="flex flex-col gap-10 pb-24">
      <StepIndicator variant="pills" steps={steps} current={index} />

      <PageHeading title={heading.title} description={heading.description} descriptionClassName="max-w-none" />

      {editId && !original ? (
        loadFailed ? (
          <p className="py-16 text-center text-sm text-white/60">This recognition couldn&apos;t be loaded. It may have been deleted.</p>
        ) : automatic ? (
          <p className="py-16 text-center text-sm text-white/60">
            Donor and sponsor recognitions are made automatically from a donation or a sponsor package, so they can&apos;t be
            edited. You can delete one from Recognition posts.
          </p>
        ) : (
          <Loader className="m-10" />
        )
      ) : (
        <div className="flex flex-col xl:flex-row xl:items-start gap-10 xl:gap-9">
          <div className="flex-1 min-w-0">
            {step === "who" ? (
              <WhoStep
                audience={audience}
                onAudience={(a) => {
                  setAudience(a);
                  setAudienceError("");
                }}
                error={audienceError}
              />
            ) : step === "template" ? (
              <TemplateStep audience={audience} playerTemplate={playerTemplate} onPlayerTemplate={setPlayerTemplate} />
            ) : (
              <CustomizeStep
                template={playerTemplate}
                isTournament={isTournament}
                badge={badge}
                onBadge={setBadge}
                color={color}
                onColor={setColor}
                onGame={pickGame}
                onTeam={pickTeam}
                players={teamPlayers}
                givers={staff}
                sourceChosen={!!source}
                kept={
                  kept
                    ? {
                        giver: `${kept.recognizedBy.name} · ${roleLabelOf(kept.recognizedBy.role)}`,
                        player: kept.player.name,
                        game: kept.game ? `${kept.game.home.name} vs ${kept.game.away.name}` : null,
                        onChange: () => setKeepPeople(false),
                      }
                    : null
                }
                gameSides={needsSide && game ? { home: game.teamNames?.home ?? game.home.shortName, away: game.teamNames?.away ?? game.away.shortName } : null}
                peopleLoading={peopleLoading}
                form={shown}
                errors={errors}
                update={update}
              />
            )}
          </div>
          {step === "who"
            ? side(
                <InfoCard title="Tip">
                  Next you&rsquo;ll pick a template and write the shout-out. Once published, it shows up on the Recognition Wall in
                  the Fan Hub.
                </InfoCard>
              )
            : step === "template"
              ? side(
                  <InfoCard title="What happens next?">
                    {automaticAudience
                      ? "There's nothing to fill in: Fan Hub posts this card for you."
                      : "You\u2019ll fill in what this template shows and see a live preview before you publish."}
                  </InfoCard>
                )
              : side(
                  <section className="rounded-[8px] bg-[#ffffff0f] p-6 flex flex-col gap-6 isolate text-white">
                    <div className="flex flex-col gap-2">
                      <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase">Live preview</h3>
                      <p className="text-base leading-6 opacity-70">This is how it will appear on the fan app.</p>
                    </div>
                    <div className="rounded-[8px] bg-[#00000066] p-4 flex justify-center overflow-clip">
                      <FanAppCard template={playerTemplate === "Profile" ? "Profile" : "Game"} data={fanCardOf(previewData, playerTemplate, color, { player: !kept && !player, giver: !previewData.recognizedBy })} width={354} />
                    </div>
                  </section>
                )}
        </div>
      )}

      {step === "details" ? (
        <WizardFooter
          onBack={() => setStep("template")}
          backLabel="Back"
          backClassName="px-6"
          secondaryLabel="Save Draft"
          secondaryVariant="glass"
          onSecondary={() => {
            if (!saving) void save("DRAFT");
          }}
          primaryLabel={saving ? "Saving…" : "Publish Recognition"}
          primaryDisabled={saving}
          onPrimary={() => void save("PUBLISHED")}
        />
      ) : (
        <WizardFooter
          onBack={step === "who" ? () => router.push(routes.ui.recognitionPosts) : () => setStep("who")}
          backLabel={step === "who" ? "Cancel" : "Back"}
          backClassName="px-6"
          primaryLabel={step === "template" ? (automaticAudience ? "Back to Recognitions" : "Use This Template") : "Continue"}
          onPrimary={next}
        />
      )}
    </div>
  );
}
