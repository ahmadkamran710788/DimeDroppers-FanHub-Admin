import type { OrgFormState } from "@/components/organization/org-form/form";

export type SectionKey = "orgTeam" | "sportLevel" | "location" | "description" | "contact" | "social" | "branding";

export interface SectionDef {
  // The card's title; its edit page is "Edit <title>".
  title: string;
  // The edit page's address: /profile/edit/<slug>.
  slug: string;
  // The line under the edit page's title.
  description: string;
  // The edit page's "What happens next?" note.
  info: string;
  // Fields validated when this section saves.
  fields: (keyof OrgFormState)[];
}

// Figma 9.2 has the Organization & team page; the other sections' edit pages follow it, with their own lines.
const AFTER_SAVE = "Fans see the changes on your Fan Hub right after you save.";

export const SECTIONS: Record<SectionKey, SectionDef> = {
  orgTeam: {
    title: "Organization & team",
    slug: "organization",
    description: "These details show on your Fan Hub header and profile.",
    info: "Fans see the new name on your Fan Hub right after you save. Your teams, games and followers stay the same.",
    fields: ["organizationName", "organizationType", "eventType", "teamName", "nickName"],
  },
  sportLevel: {
    title: "Sport & level",
    slug: "sport-level",
    description: "Your sport and level show on your Fan Hub profile.",
    info: AFTER_SAVE,
    fields: ["sport", "level"],
  },
  location: {
    title: "Location",
    slug: "location",
    description: "Your address and conference show on your Fan Hub profile.",
    info: AFTER_SAVE,
    fields: ["streetAddress", "city", "state", "zipCode", "conference"],
  },
  description: {
    title: "Description",
    slug: "description",
    description: "The short intro fans read on your Fan Hub profile.",
    info: AFTER_SAVE,
    fields: ["description"],
  },
  contact: {
    title: "Contact",
    slug: "contact",
    description: "How fans and partners reach your organization.",
    info: AFTER_SAVE,
    fields: ["contactName", "contactPosition", "phone", "email", "website"],
  },
  social: {
    title: "Social networks",
    slug: "social",
    description: "Links to your social pages on your Fan Hub profile.",
    info: AFTER_SAVE,
    fields: ["facebookUrl", "instagramUrl", "xUrl", "youtubeUrl", "tiktokUrl"],
  },
  branding: {
    title: "Branding",
    slug: "branding",
    description: "Your logo and colors across your Fan Hub.",
    info: AFTER_SAVE,
    fields: [],
  },
};

export const SECTION_ORDER: SectionKey[] = ["orgTeam", "sportLevel", "location", "description", "contact", "social", "branding"];

// The section an edit page's address names, or null for an unknown one.
export const sectionBySlug = (slug: string): SectionKey | null =>
  SECTION_ORDER.find((key) => SECTIONS[key].slug === slug) ?? null;
