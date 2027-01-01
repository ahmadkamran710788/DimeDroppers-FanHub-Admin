// Shapes shared by the Graphics Studio's drawing modules and screens. They follow the developer's studio
// (docs/ui/Dime_Unified_Graphics_Studio) field for field, so a project file exported there opens here.

// A size a design is drawn at. `phone` is the Partner Offers screen.
export type FormatKey = "portrait" | "square" | "story" | "wide" | "phone";

// Who the graphic is for: a school and its team (Sports) or a business (Brands, Partner Offers).
export interface DesignBrand {
  school: string;
  team: string;
  mark: string;
  primary: string;
  secondary: string;
  accent: string;
  // A data URL, or "" for the drawn mark.
  logo: string;
}

export interface DesignSponsor {
  enabled: boolean;
  tag: string;
  name: string;
  logo: string;
}

export interface DesignMedia {
  // The sample photo's number in its sprite sheet.
  photo: number;
  // An uploaded image or video as a data URL, or "".
  src: string;
  type: string;
  // "photo" or "graphic" (the brand mark instead of a photo).
  mode: string;
  x: number;
  y: number;
  zoom: number;
  mono: boolean;
  tint: number;
}

// One design: a template as it starts, and the same object as the editor changes it.
export interface Design {
  version: 1;
  // "brand" for Brands and Partner Offers; Sports designs have none.
  kind?: "brand";
  sector?: number;
  title: string;
  // What it's about: 0–7 the Sports categories, 8–15 the brand goals, 16–17 a Partner Offer's channel.
  k: number;
  // The look (pack) it's drawn in.
  p: number;
  format: FormatKey;
  brand: DesignBrand;
  sponsor: DesignSponsor;
  text: Record<string, string>;
  // Schedule rows: [when, opponent, detail].
  rows: string[][];
  media: DesignMedia;
  opponentLogo: string;
  font: string;
  caseStyle: string;
  page: number;
}

// A brand kit's colours and names, applied to new designs.
export interface KitData {
  brand: DesignBrand;
  sponsor: DesignSponsor;
}
