// The Communications page's two tabs (Figma 1665:15753).
export const COMMUNICATION_TABS = ["messages", "announcements"] as const;
export type CommunicationTab = (typeof COMMUNICATION_TABS)[number];
export const COMMUNICATION_TAB_LABELS: Record<CommunicationTab, string> = {
  messages: "Messages",
  announcements: "Announcements",
};

export const isCommunicationTab = (value: unknown): value is CommunicationTab =>
  COMMUNICATION_TABS.includes(value as CommunicationTab);

// Who an announcement goes to: the whole fan hub, every follower, or one team's followers.
export type AnnouncementAudience = "organization" | "all-followers" | "team-followers";

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  // "Boys Basketball Followers" for one team's followers.
  sentTo: string;
  sentAt: string;
}

// The list's "All Audiences" filter.
export const AUDIENCE_FILTERS = [
  { label: "All Audiences", value: "" },
  { label: "Organization", value: "organization" },
  { label: "All Followers", value: "all-followers" },
  { label: "Team Followers", value: "team-followers" },
] as const;

// Send To on the New Announcement page.
export type SendTo = "followers" | "organization";
export const SEND_TO_OPTIONS: { value: SendTo; label: string; description: string }[] = [
  { value: "followers", label: "Followers", description: "Only people who follow you." },
  { value: "organization", label: "Organization", description: "Everyone in your fan hub." },
];

export type FollowerScope = "all" | "team";
export const FOLLOWER_OPTIONS = [
  { label: "All Followers", value: "all" },
  { label: "Team Followers", value: "team" },
];

export const TITLE_MAX = 60;
export const MESSAGE_MAX = 250;

// Nothing can be sent yet: the backend has no announcements.
export const SEND_COMING_SOON = "Sending announcements is coming soon.";
