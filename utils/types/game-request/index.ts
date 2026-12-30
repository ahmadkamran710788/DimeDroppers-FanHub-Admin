// Per-game staff requests: a fan asks to be the official scorekeeper or videographer of one
// game (docs/fanhub-scorekeeper-game-request-admin.md, docs/fanhub-videographer-game-request-admin.md).
// Both APIs return the same shape; only the game's "is official" flag is named per role.

export type GameRequestStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface GameRequest {
  id: string;
  status: GameRequestStatus;
  // The fan's note.
  message: string | null;
  // The org's latest decision note + time. A decision can be switched (approve ↔ reject) until the game is
  // live, so reviewedAt is the time of the latest one; there is no separate approval date.
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  // False once the game is live or played: it can't be approved, rejected or revoked any more.
  canAnswer?: boolean;
  fan: { id: string; name: string | null; email: string | null };
  game: {
    id: string;
    title: string;
    opponent: string | null;
    // The opponent's logo (a signed link that lasts an hour; don't keep it); null when there is none. On a tournament
    // game it is the tournament (host organisation) logo. Missing on a server before 29 Dec 2026.
    opponentLogoUrl?: string | null;
    sport: string | null;
    gender: string | null;
    level: string | null;
    // The venue's wall-clock start written with a "Z" (read it in UTC), as on the Schedule.
    start: string;
    end: string | null;
    // Real UTC start.
    utcTime: string;
    status: string | null;
    // This fan is currently the game's official scorekeeper / videographer (per role).
    isOfficialScorekeeper?: boolean;
    isOfficialVideographer?: boolean;
  };
  school: { id: string; name: string; logoUrl: string | null };
  // Fan is already an ACTIVE member of that role's pool; false means accepting will add them.
  inPool: boolean;
  // Approved videographers: clips they uploaded for this game (Figma 5.2 "Uploads"). Not sent by the API yet.
  uploadCount?: number | null;
}

export interface GameRequestsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  errorCode: string | null;
  // One-element list; read data[0].
  data: [
    {
      items: GameRequest[];
      // Pending count for the school regardless of the status filter.
      pendingCount: number;
      pagination: { page: number; limit: number; total: number; totalPages: number; isLast: boolean };
    },
  ];
}
