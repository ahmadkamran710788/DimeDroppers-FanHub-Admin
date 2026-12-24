// Sample data until the backend lets an organisation manage add-ons: today they are a fixed catalog Dime sets,
// with no prices, statuses or order of their own. Mirrors Figma 16.6 (Sponsors – Add-ons).

export type AddOnStatus = "Active" | "Inactive";

export interface AddOn {
  id: string;
  name: string;
  description: string;
  // Whole dollars.
  price: number;
  status: AddOnStatus;
  // Position in the list sponsors see.
  displayOrder: number;
  // Number of sponsorship packages that include this add-on.
  packages: number;
}

export const ADD_ON_STATUSES: readonly AddOnStatus[] = ["Active", "Inactive"];

// Each status pill's fill (Figma "Status": Active is green with navy text; Inactive isn't drawn, so a grey one).
export const ADD_ON_STATUS_FILL: Record<AddOnStatus, string> = {
  Active: "bg-success",
  Inactive: "bg-[#a8a8a8]",
};

const addOn = (name: string, description: string, price: number, status: AddOnStatus = "Active") => ({
  name,
  description,
  price,
  status,
});

// Figma's ten on page 1, then four more so the stats read as drawn: 14 in all, 12 active at $288.50 on average.
export const SAMPLE_ADD_ONS: AddOn[] = [
  addOn("Physical Signature", "Your logo on a sign at the venue", 250),
  addOn("Live Announcements", "Sponsor named by the announcer during the game", 199),
  addOn("Social Media Blast", "Post about the sponsor on your social accounts", 300),
  addOn("Newsletter Blast", "Sponsor block in your email newsletter", 150),
  addOn("Website Listing", "Logo and link on your website", 175),
  addOn("Premium Logo Placement", "Logo in the main spot of the Fan Hub", 500),
  addOn("Photo Opportunity", "Sponsor photo with the team", 225),
  addOn("Video Board Ad", "Sponsor ad on the venue screen", 400),
  addOn("Ticket Giveaway", "Sponsor gives fans free tickets", 350),
  addOn("Halftime Recognition", "Sponsor thanked on court at halftime", 450),
  addOn("Jersey Patch", "Sponsor patch on the team’s warm-up shirts", 225),
  addOn("Scoreboard Sponsor", "Logo beside the scoreboard", 238),
  addOn("Team Banner", "Sponsor banner behind the team bench", 300, "Inactive"),
  addOn("Concession Coupon", "Sponsor coupon handed out at concessions", 100, "Inactive"),
].map((a, i) => ({ ...a, id: `sample-add-on-${i + 1}`, displayOrder: i + 1, packages: 8 }));
