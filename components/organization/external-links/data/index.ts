import type { SavedSchool } from "@/utils/types/school";

export interface ExternalLinkConfig {
  id: "ticketing" | "streaming" | "store";
  title: string;
  description: string;
  logo: string;
  logoAlt: string;
  // Where Figma draws the logo inside its 96×64 box (an `inset-[…]` utility).
  logoInset: string;
  label: string;
  placeholder: string;
  providerName: string;
  saveLabel: string;
  // Key in the feature-links PATCH payload.
  payloadKey: "buyTickets" | "watchGame" | "teamStores";
  // Field the school GET returns the saved link under.
  savedField: keyof SavedSchool;
  // May be saved empty, which clears the link (GoFan, so a school can sell through in-app tickets).
  optional?: boolean;
  // Shown to schools only (GoFan ticketing, NFHS Network streaming), not to tournaments.
  schoolOnly?: boolean;
  // Shown to tournaments only (the T5 Sportswear team store), not to schools.
  tournamentOnly?: boolean;
  // "Test connection" can check it (GoFan and NFHS Network pages). The T5 store can't be tested, so it has no
  // Test button and reads "Not testable" (Figma 6.1).
  testable: boolean;
}

export const EXTERNAL_LINKS: ExternalLinkConfig[] = [
  {
    id: "ticketing",
    title: "Ticketing",
    description: "Add your GoFan link so fans can buy tickets for your games.",
    logo: "/images/external-links/gofan-logo.png",
    logoAlt: "GoFan",
    logoInset: "inset-[calc(33.55%-0.33px)_calc(12.5%-0.75px)]",
    label: "GoFan link",
    placeholder: "https://gofan.co/your-organization",
    providerName: "GoFan",
    saveLabel: "Save ticketing link",
    payloadKey: "buyTickets",
    savedField: "gofanSchoolPage",
    optional: true,
    schoolOnly: true,
    testable: true,
  },
  {
    id: "streaming",
    title: "Streaming",
    description: "Add your NFHS Network link so fans can watch your games live and on-demand.",
    logo: "/images/external-links/nfhs-logo.png",
    logoAlt: "NFHS Network",
    logoInset: "inset-[calc(19.91%-0.6px)_calc(12.5%-0.75px)]",
    label: "NFHS Network link",
    placeholder: "https://www.nfhsnetwork.com/your-organization",
    providerName: "NFHS Network",
    saveLabel: "Save streaming link",
    payloadKey: "watchGame",
    savedField: "nfhsNetworkLink",
    schoolOnly: true,
    testable: true,
  },
  {
    id: "store",
    title: "Team store",
    description: "Add your T5 Sportswear online store link so fans can buy team apparel and fan wear.",
    logo: "/images/external-links/t5-sportswear-logo.png",
    logoAlt: "T5 Sportswear",
    logoInset: "inset-[calc(18.75%-0.63px)_calc(24.1%-0.52px)]",
    label: "T5 Store link",
    placeholder: "https://www.t5sportswear.com/your-store",
    providerName: "T5 Sportswear",
    saveLabel: "Save team store link",
    // Same feature link the Activations "Team Stores" toggle uses.
    payloadKey: "teamStores",
    savedField: "teamStoresLink",
    testable: false,
    tournamentOnly: true,
  },
];

// The page's line under the title and the "Where fans see links" note, per organisation kind.
export const PAGE_COPY = {
  school: {
    description:
      "Add links for ticketing and live streaming so fans can easily access your games.",
    whereFansSee:
      "Ticketing and streaming links show on your team and game pages so fans can buy tickets and watch. Changes go live as soon as you save.",
  },
  // A tournament only links its team store.
  tournament: {
    description: "Add your team store link so fans can easily shop your official gear.",
    whereFansSee: "The store link shows on your team pages. Changes go live as soon as you save.",
  },
};
