import type { OrgFormState } from "@/components/organization/org-form/form";
import { LINK_CHECK_HOSTS } from "@/utils/constants/link-check-hosts";
import type { SavedSchool } from "@/utils/types/school";

export interface ExternalLinkConfig {
  id: "ticketing" | "streaming" | "store" | "fundraising";
  title: string;
  description: string;
  // The provider logo in its 96×64 box; Fundraising has none (Figma 1025:5458).
  logo?: {
    src: string;
    alt: string;
    // Where Figma draws the logo inside the box (an `inset-[…]` utility).
    inset: string;
    // How Figma crops the image inside that area (position and size utilities), when it does.
    crop?: string;
  };
  label: string;
  placeholder: string;
  providerName: string;
  saveLabel: string;
  // Key in the feature-links PATCH payload.
  payloadKey: "buyTickets" | "watchGame" | "teamStores" | "supportTeam";
  // Field the school GET returns the saved link under.
  savedField: keyof SavedSchool;
  // May be saved empty, which clears the link (GoFan, so a school can sell through in-app tickets).
  optional?: boolean;
  // Shown to schools only (GoFan ticketing, NFHS Network streaming), not to tournaments.
  schoolOnly?: boolean;
  // Shown to tournaments only (the T5 Sportswear team store), not to schools.
  tournamentOnly?: boolean;
  // "Test Connection" can check it, on these sites. The T5 store can't be tested, so it has no Test button and
  // reads "Not testable" (Figma 6.1).
  testHosts?: string[];
  // A link on another site is an error (GoFan, NFHS Network). Otherwise (fundraising) it is saved untested.
  strictHost?: boolean;
}

export const EXTERNAL_LINKS: ExternalLinkConfig[] = [
  {
    id: "ticketing",
    title: "Ticketing",
    description: "Add your GoFan link so fans can buy tickets for your games.",
    logo: {
      // Figma 1025:5458: the white GoFan logo on a clear background, 64×24, cropped from a larger image.
      src: "/images/external-links/gofan-logo-light.png",
      alt: "GoFan",
      inset: "inset-[calc(31.25%-0.38px)_calc(16.67%-0.67px)]",
      crop: "h-[105.37%] left-[-12.07%] top-[-2.68%] w-[124.14%]",
    },
    label: "GoFan link",
    placeholder: "https://gofan.co/your-organization",
    providerName: "GoFan",
    saveLabel: "Save Ticketing Link",
    payloadKey: "buyTickets",
    savedField: "gofanSchoolPage",
    optional: true,
    schoolOnly: true,
    testHosts: LINK_CHECK_HOSTS.ticketing,
    strictHost: true,
  },
  {
    id: "streaming",
    title: "Streaming",
    description: "Add your NFHS Network link so fans can watch your games live and on-demand.",
    logo: {
      src: "/images/external-links/nfhs-logo.png",
      alt: "NFHS Network",
      inset: "inset-[calc(19.91%-0.6px)_calc(12.5%-0.75px)]",
    },
    label: "NFHS Network link",
    placeholder: "https://www.nfhsnetwork.com/your-organization",
    providerName: "NFHS Network",
    saveLabel: "Save Streaming Link",
    payloadKey: "watchGame",
    savedField: "nfhsNetworkLink",
    schoolOnly: true,
    testHosts: LINK_CHECK_HOSTS.streaming,
    strictHost: true,
  },
  {
    id: "store",
    title: "Team store",
    description: "Add your T5 Sportswear online store link so fans can buy team apparel and fan wear.",
    logo: {
      src: "/images/external-links/t5-sportswear-logo.png",
      alt: "T5 Sportswear",
      inset: "inset-[calc(18.75%-0.63px)_calc(24.1%-0.52px)]",
    },
    label: "T5 Store link",
    placeholder: "https://www.t5sportswear.com/your-store",
    providerName: "T5 Sportswear",
    saveLabel: "Save Team Store Link",
    // Same feature link the Activations "Team Stores" toggle uses.
    payloadKey: "teamStores",
    savedField: "teamStoresLink",
    tournamentOnly: true,
  },
  {
    id: "fundraising",
    title: "Fundraising",
    description: "Add your fundraising page so fans can donate from Support a Team in the Fan Hub app.",
    label: "Fundraising link",
    placeholder: "https://givebutter.com/your-campaign",
    // Reads "The fundraising page returned an error (404)." in the failed-test alert.
    providerName: "The fundraising page",
    saveLabel: "Save Fundraising Link",
    // The "Support a Team" feature link.
    payloadKey: "supportTeam",
    savedField: "supportTeamLink",
    optional: true,
    testHosts: LINK_CHECK_HOSTS.fundraising,
  },
];

// The links kept on the organisation profile (Figma 1025:5458 Website / Social media): saved with the profile,
// not as feature links, and never tested.
export interface ProfileLinksConfig {
  id: "website" | "social";
  title: string;
  description: string;
  saveLabel: string;
  fields: { field: keyof OrgFormState & keyof SavedSchool; label: string; placeholder: string }[];
}

export const PROFILE_LINKS: ProfileLinksConfig[] = [
  {
    id: "website",
    title: "Website",
    description: "Add your school or athletics website. It is shown on your Fan Hub page.",
    saveLabel: "Save Website Link",
    fields: [{ field: "website", label: "Website link", placeholder: "https://your-school.org" }],
  },
  {
    id: "social",
    title: "Social media",
    description: "Add your social accounts so fans can follow your teams.",
    saveLabel: "Save Social Links",
    fields: [
      { field: "instagramUrl", label: "Instagram", placeholder: "https://instagram.com/your-team" },
      { field: "tiktokUrl", label: "TikTok", placeholder: "https://tiktok.com/@your-team" },
      { field: "facebookUrl", label: "Facebook", placeholder: "https://facebook.com/your-team" },
      { field: "youtubeUrl", label: "YouTube", placeholder: "https://youtube.com/@your-team" },
    ],
  },
];

// The page's line under the title and the "Where fans see links" note, per organisation kind.
export const PAGE_COPY = {
  school: {
    description:
      "Add links for tickets, live streaming, fundraising, website and social accounts so fans can find them in the Fan Hub app.",
    whereFansSee:
      "Ticketing and streaming show on team and game pages. Fundraising shows in Support a Team. Website and social links show on your Fan Hub page. Test a link before you save it.",
  },
  // A tournament has no ticketing or streaming links.
  tournament: {
    description:
      "Add links for your team store, fundraising, website and social accounts so fans can find them in the Fan Hub app.",
    whereFansSee:
      "Team store and fundraising show in Shop and Support a Team. Website and social links show on your Fan Hub page. Test a link before you save it.",
  },
};
