import * as yup from "yup";

export const DESCRIPTION_MAX = 250;

// Notifications show the title as the card body, which fits about 2 lines (~65 characters).
export const NAME_MAX = 60;

// Figma 15.4d: an arcade challenge's description.
export const CHALLENGE_MAX = 250;

// Figma 15.4a "Purpose": what the campaign raises money for, one of six.
export const PURPOSE_OPTIONS = ["Travel", "Uniforms", "Equipment", "Meals", "General Team Support", "Custom Campaign"] as const;
export type CampaignPurpose = (typeof PURPOSE_OPTIONS)[number];

// Figma 15.4b "Fundraiser mode".
export type FundraiserMode = "TEAM" | "PLAYERS";

// Figma 15.4c "Team photo".
export type PhotoSource = "TEAM" | "UPLOAD";

// Figma 15.4d: how fans pledge per stat or per successful round.
export type PledgeKind = "OPEN" | "LIMITS";

// Figma 15.4d: the stats fans can pledge on, and the Dime Arcade games.
export const PLEDGE_STATS = ["2-Point Makes", "3-Point Makes", "Free Throws", "Assists", "Rebounds", "Steals", "Blocks"] as const;
export const ARCADE_GAMES = ["Free Throw", "3-Point Contest", "Hot Streak", "Time Race"] as const;

const money = (required: string) =>
  yup
    .string()
    .required(required)
    .test("is-positive", "Enter an amount greater than $0", (v) => Number(v) > 0);

const name = yup.string().trim().required("Campaign name is required").max(NAME_MAX, `Keep the campaign name to ${NAME_MAX} characters`);
const goal = money("Goal amount is required");
const endDate = yup
  .string()
  .required("End date is required")
  // A campaign runs through the end of its end date, so a one-day campaign is valid.
  .test("not-before-start", "End date can't be before the start date", function (value) {
    const { startDate } = this.parent;
    if (!startDate || !value) return true;
    return value >= startDate;
  });
const description = yup.string().trim().max(DESCRIPTION_MAX, `Keep it under ${DESCRIPTION_MAX} characters`);

// ---- Create wizard (Figma 15.4a–e), one schema per step. ----

// 15.4a: the purpose, the name and the team (a school team, or a tournament event's team).
export const purposeStepSchema = (isTournament: boolean) =>
  yup.object({
    purpose: yup.string().required("Pick what you're raising money for"),
    name,
    ...(isTournament
      ? { fanHubTeamId: yup.string().required("Select the team this campaign is for") }
      : { teamId: yup.string().required("Select the team this campaign is for") }),
  });

// 15.4b: the goal, the dates and, with player goals, each player's goal.
export const goalStepSchema = yup.object({
  goal,
  startDate: yup.string().required("Start date is required"),
  endDate,
  mode: yup.string<FundraiserMode>().required(),
  playerGoal: yup.string().when("mode", {
    is: "PLAYERS",
    then: () => money("Goal per player is required"),
  }),
});

// 15.4c: the story fans read first, and the photo.
export const storyStepSchema = yup.object({
  description: description.required("Tell fans why you're raising funds"),
  photoSource: yup.string<PhotoSource>().required(),
  photoName: yup.string().when("photoSource", {
    is: "UPLOAD",
    then: (s) => s.required("Choose a photo to upload"),
  }),
});

// 15.4d: a stat's or an arcade game's pledge; with limits the minimum is needed and the maximum can't be under it.
const pledge = yup.object({
  kind: yup.string<PledgeKind>().required(),
  min: yup.string().when("kind", { is: "LIMITS", then: () => money("Minimum pledge is required") }),
  max: yup.string().test("not-below-min", "Maximum can't be below the minimum", function (value) {
    const { kind, min } = this.parent;
    if (kind !== "LIMITS" || !value || !min) return true;
    return Number(value) >= Number(min);
  }),
});

// 15.4d: a switched-on pledge needs at least one stat or game; each arcade game needs its challenge. The lists hold
// only what is picked, in the order shown.
export const addOnsStepSchema = yup.object({
  statOn: yup.boolean(),
  stats: yup.array(yup.string()).when("statOn", { is: true, then: (s) => s.min(1, "Choose at least one stat") }),
  statPledges: yup.array(pledge),
  arcadeOn: yup.boolean(),
  games: yup.array(yup.string()).when("arcadeOn", { is: true, then: (s) => s.min(1, "Choose at least one game") }),
  challenges: yup.array(
    pledge.shape({
      description: yup.string().trim().required("Describe the challenge").max(CHALLENGE_MAX, `Keep it under ${CHALLENGE_MAX} characters`),
    })
  ),
});

// What the API needs to save a campaign, draft or live: checked again before either is sent.
export const saveCampaignSchema = (isTournament: boolean) =>
  yup.object({
    name,
    ...(isTournament
      ? { fanHubTeamId: yup.string().required("Select the team this campaign is for") }
      : { teamId: yup.string().required("Select the team this campaign is for") }),
    goal,
    endDate: yup.string().required("End date is required"),
    description,
  });

// ---- Edit campaign (Figma 15.5) ----

// A school campaign keeps a team; a tournament campaign's team is fixed once created, so it isn't checked.
export const editCampaignSchema = (isTournament: boolean) =>
  yup.object({
    name,
    teamId: isTournament ? yup.string() : yup.string().required("Select the team this campaign is for"),
    goal,
    startDate: yup.string().required("Start date is required"),
    endDate,
    description,
  });
