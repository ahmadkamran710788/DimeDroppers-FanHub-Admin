// Fan uploads, photobooth images and the Fan Wall: /fanhub/org/fan-wall/drafts, /fanhub/org/photobooth/jobs and
// /fanhub/org/fan-wall (FANHUB_FAN_WALL_UPLOAD_ADMIN.md).

export type PhotoboothJobStatus = "COMPLETED" | "FAILED" | "QUEUED" | (string & {});

export interface FanWallPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isLast: boolean;
}

export interface PhotoboothTemplate {
  id: string;
  name: string;
  sport: string | null;
}

export interface PhotoboothGame {
  id: string;
  title: string | null;
  sports: string | null;
  utcTime: string | null;
}

// Where the org's review of an image stands: PENDING (not reviewed), ACCEPTED (on the fan wall) or REJECTED.
export type PhotoboothReviewStatus = "PENDING" | "ACCEPTED" | "REJECTED";

// One fan photobooth image (a "job"). `resultUrl` is a presigned image URL, set once COMPLETED.
export interface PhotoboothJob {
  id: string;
  status: PhotoboothJobStatus;
  reviewStatus: PhotoboothReviewStatus;
  progress: number;
  resultUrl: string | null;
  createdAt: string;
  completedAt: string | null;
  fan: { id: string; name: string; email: string; avatarUrl: string | null };
  template: PhotoboothTemplate;
  game: PhotoboothGame;
}

export interface PhotoboothGallery {
  items: PhotoboothJob[];
  pagination: FanWallPagination;
  summary: { totalJobs: number; completedCount: number; failedCount: number; queuedCount: number };
}

// Fan Hub moderation's say on a photo (FANHUB_MODERATION_ADMIN.md §8): VISIBLE (fans see it once approved), PENDING
// (waiting for the automatic photo check), HIDDEN (hidden after reports, waiting for a moderator) or REMOVED (taken down
// by a moderator; its image URL is null). Only Fan Hub moderation brings a HIDDEN or REMOVED photo back.
export type FanWallModerationStatus = "VISIBLE" | "PENDING" | "HIDDEN" | "REMOVED";

// Why fans reported a post (FANHUB_ORG_FAN_WALL_MODERATION_REASONS_ADMIN.md). MINOR_SAFETY and SEXUAL hide it on the first
// report; any reason hides it once 3 different fans report it.
export type FanWallModerationReason =
  | "MINOR_SAFETY"
  | "SEXUAL"
  | "VIOLENCE"
  | "SELF_HARM"
  | "HARASSMENT"
  | "HATE"
  | "PRIVACY"
  | "ILLEGAL"
  | "SPAM"
  | "IMPERSONATION"
  | "COPYRIGHT"
  | "OTHER";

export type FanWallModerationSeverity = "CRITICAL" | "HIGH" | "NORMAL" | "LOW";

// The review state at Dime Droppers.
export type FanWallModerationCaseStatus = "OPEN" | "IN_REVIEW" | "ACTIONED" | "DISMISSED" | "ESCALATED";

// Why a wall post was hidden or reported. Never says who reported it or what they wrote.
export interface FanWallModeration {
  status: FanWallModerationStatus;
  // Each reported reason and how many reports gave it, most serious first. Empty: hidden, reason not known.
  reasons: { reason: FanWallModerationReason; label: string; count: number }[];
  topReason: FanWallModerationReason | null;
  topReasonLabel: string | null;
  severity: FanWallModerationSeverity;
  reportCount: number;
  caseStatus: FanWallModerationCaseStatus | null;
  // When it was hidden automatically or removed by a moderator; null when it was not hidden.
  hiddenAt: string | null;
}

export interface FanWallFan {
  id: string;
  name: string;
  avatarUrl: string | null;
}

// One photo a fan uploaded from the app, waiting for (or past) the org's review.
export interface FanWallDraft {
  id: string;
  schoolId: string;
  // A tournament submission's event; null for a school.
  eventId: string | null;
  status: PhotoboothReviewStatus;
  // null once Fan Hub moderation removed the photo.
  imageUrl: string | null;
  // Sent once the moderation backend is live; absent before.
  moderationStatus?: FanWallModerationStatus;
  // null when the uploader's account was removed.
  fan: FanWallFan | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface FanWallDraftPage {
  items: FanWallDraft[];
  pagination: FanWallPagination;
}

// One image on the wall; `id` is the wall item id (for remove and reorder). A photobooth image or a fan's
// upload: exactly one of photoboothJob / upload is set (older responses have no source: photobooth).
export interface FanWallItem {
  id: string;
  sortOrder: number;
  createdAt: string;
  source?: "PHOTOBOOTH" | "UPLOAD";
  // Sent once the moderation backend is live; absent before. A REMOVED item's image URLs are null.
  moderationStatus?: FanWallModerationStatus;
  // Why it was hidden or reported; null for a visible post that was never reported, absent on older backends.
  moderation?: FanWallModeration | null;
  photoboothJob:
    | (Omit<PhotoboothJob, "progress" | "fan" | "reviewStatus"> & {
        fan: FanWallFan;
      })
    | null;
  upload?: { imageUrl: string | null; fan: FanWallFan | null } | null;
}

export interface FanWallPage {
  items: FanWallItem[];
  pagination: FanWallPagination;
}
