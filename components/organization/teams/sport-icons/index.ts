// Figma's sport icons on the Teams page: a 24px white one in the table's Sport column and a 20px one (black at
// 66%, as drawn) in the sport tabs. A sport without its own icon gets the trophy, as Track & Field does.
const KEYS: [RegExp, string][] = [
  [/basket/i, "basketball"],
  [/volley/i, "volleyball"],
  [/soccer/i, "soccer"],
  [/football/i, "football"],
  [/track|field|cross.?country|running/i, "track"],
];

const keyFor = (sport: string) => KEYS.find(([re]) => re.test(sport))?.[1] ?? "track";

export const sportRowIcon = (sport: string) => `/icons/sports/${keyFor(sport)}.svg`;
export const sportTabIcon = (sport: string) => `/icons/sports/${keyFor(sport)}-tab.svg`;
