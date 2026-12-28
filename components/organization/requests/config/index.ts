import { routes } from "@/utils/routes";

// What differs between the per-game request queues: wording, endpoints and the game column that holds the
// approved fan. The page, table, menus and review dialog are shared.
export interface GameRequestConfig {
  // Singular role name, e.g. "Scorekeeper".
  role: string;
  // Page heading and the line under it (Figma 4.1 / 5.1).
  title: string;
  description: string;
  // What the fan asked to do, e.g. "keep score" → "request to keep score for <game>".
  duty: string;
  // Past tense for the fan's track record, e.g. "Fan · 3 games scored".
  done: string;
  // Who the approved fan is in the menu, e.g. "Message videographer" (Figma 5.2); a pending fan is "fan".
  approvedNoun: string;
  // The Rating column's right padding: Figma 4.1 draws it 16px, 5.1 24px.
  ratingInset: string;
  // The schedule row's columns that hold this role's approved fan, to count the games a fan has done.
  officialColumns: readonly string[];
  endpoints: {
    list: string;
    accept: (requestId: string) => string;
    reject: (requestId: string) => string;
  };
}

export const SCOREKEEPER_REQUESTS: GameRequestConfig = {
  role: "Scorekeeper",
  title: "Scorekeeper requests",
  description: "Fans who asked to keep score at your games. Team staff or admins approve one scorekeeper per game.",
  duty: "keep score",
  done: "scored",
  approvedNoun: "fan",
  ratingInset: "pr-4",
  officialColumns: ["officialScorekeeperFanId", "officialAwayScorekeeperFanId"],
  endpoints: {
    list: routes.api.listScorekeeperRequests,
    accept: routes.api.acceptScorekeeperRequest,
    reject: routes.api.rejectScorekeeperRequest,
  },
};

export const VIDEOGRAPHER_REQUESTS: GameRequestConfig = {
  role: "Videographer",
  title: "Videographer requests",
  description: "Fans who asked to film your games. Approved videographers upload to Media as official footage.",
  duty: "film",
  done: "filmed",
  approvedNoun: "videographer",
  ratingInset: "pr-6",
  officialColumns: ["officialVideographerFanId"],
  endpoints: {
    list: routes.api.listVideographerRequests,
    accept: routes.api.acceptVideographerRequest,
    reject: routes.api.rejectVideographerRequest,
  },
};
