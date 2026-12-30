export interface ScheduleItem {
  id: string;
  schoolId: string;
  title: string;
  opponent: string | null;
  opponentLogoUrl: string | null;
  description: string | null;
  location: string | null;
  // Court / Field (e.g. "Court 1"); null for none. Missing from servers without backend item 2.4.
  court?: string | null;
  // The event's local wall-clock time written with a "Z" (not a real UTC instant); compare times with utcTime.
  start: string;
  // The real UTC start; missing on older rows.
  utcTime?: string | null;
  // The venue's time zone abbreviation (e.g. "ET") when the backend sends it; otherwise it's worked out from
  // `start` - `utcTime` (see venueZone in schedule/game-date).
  timezone?: string | null;
  end: string | null;
  isAllDay: boolean;
  homeAway: "home" | "away" | "neutral" | null;
  // The calendar's status; since the 12 Dec backend change it also says when the game is live, final or postponed.
  status: "confirmed" | "tentative" | "cancelled" | "postponed" | "live" | "final" | null;
  result: string | null;
  // The game's live state from scorekeeping.
  matchStatus?: "pending" | "live" | "final" | null;
  gender: string | null;
  season: string | null;
  sports: string | null;
  level: string | null;
  sourcePlatform: string;
  // The school's team that plays the game, and the opponent when it is a school team in Fan Hub (schoolTeamIds).
  teamId?: string | null;
  opponentSchoolTeamId?: string | null;
  // The opponent's organisation when the game is mapped to its team; null for a free-text opponent.
  opponentSchool?: OpponentSchoolRef | null;
  // GAME or PRACTICE; null when the event has no type (treated like a game).
  activityType?: "GAME" | "PRACTICE" | null;
  createdAt: string;
  updatedAt: string;
}

export interface OpponentSchoolRef {
  id: string;
  name: string | null;
  logoUrl: string | null;
}

// One organisation in the Add game opponent dropdown.
export interface ScheduleOpponent {
  type: string;
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  logoUrl: string | null;
  isClaimed: boolean;
}

export interface ScheduleOpponentsResponse {
  data: [{ items: ScheduleOpponent[]; pagination: SchedulePagination }];
}

// A team a game is mapped to (resolve-teams).
export interface ResolvedScheduleTeam {
  teamId: string;
  teamName: string;
  level: string | null;
  gender: string | null;
  schoolId: string;
  schoolName: string | null;
  logoUrl: string | null;
}

export interface ResolvedScheduleTeams {
  ownTeam: ResolvedScheduleTeam;
  opponentTeam: ResolvedScheduleTeam;
}

export interface ResolveTeamsResponse {
  data: [ResolvedScheduleTeams];
}

export interface SchedulePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isLast: boolean;
}

export interface ScheduleSummary {
  totalGames: number;
  homeGames: number;
  awayGames: number;
  neutralGames: number;
  events: number;
  completed: number;
  homePercent: number;
  awayPercent: number;
  neutralPercent: number;
  eventsPercent: number;
}

export interface ScheduleListResponse {
  statusCode: number;
  success: boolean;
  message: string;
  errorCode: null | string;
  data: [{ items: ScheduleItem[]; pagination: SchedulePagination; summary: ScheduleSummary }];
}

// One side of a GET /schedules/games row: id / name are the school, teamId / teamName its team.
export interface ScheduleGameSide {
  id: string | null;
  name: string | null;
  teamId?: string | null;
  teamName?: string | null;
}

// A row of GET /fanhub/org/schedules/games (games only).
export interface ScheduleGame {
  id: string;
  title: string;
  start: string;
  utcTime?: string | null;
  sports: string | null;
  level: string | null;
  activityType: string;
  home: ScheduleGameSide | null;
  away: ScheduleGameSide | null;
}

export interface ScheduleGamesResponse {
  data: [{ school: { id: string }; schedules: ScheduleGame[]; pagination: SchedulePagination }];
}

export interface ScheduleItemResponse {
  statusCode: number;
  success: boolean;
  message: string;
  errorCode: null | string;
  data: [ScheduleItem];
}

// POST fanhub/scrape/maxpreps/:schoolId (Import schedule → Upload your file), data[0] on success: `added` new games,
// `skipped` rows already on the schedule, `count` all of the organisation's games.
export interface ScheduleImportResult {
  matched: true;
  added: number;
  skipped: number;
  count: number;
  school: unknown;
}

// A bad row of an uploaded CSV, on the 400 answer's `errors` (`row` counts the header as line 1).
export interface ScheduleCsvRowError {
  row: number;
  message: string;
}
