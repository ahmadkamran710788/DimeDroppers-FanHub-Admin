export const GENDER_OPTIONS = [
  { label: "Boys", value: "Boys" },
  { label: "Girls", value: "Girls" },
  { label: "Other", value: "Other" },
];

export const SEASON_OPTIONS = [
  "Fall 23-24", "Fall 24-25", "Fall 25-26", "Fall 26-27",
  "Spring 23-24", "Spring 24-25", "Spring 25-26",
  "Winter 23-24", "Winter 24-25", "Winter 25-26",
].map((s) => ({ label: s, value: s }));

// The 19 Fan Hub sports, as the backend lists them. A game mapped to an opponent organisation matches the sport
// against each school's sport (department) names, so these are written the same way (e.g. "Track and Field").
export const SPORTS_OPTIONS = [
  "Basketball", "Football", "Soccer", "Baseball", "Softball", "Volleyball", "Flag Football", "Ice Hockey",
  "Wrestling", "Field Hockey", "Cross Country", "Track and Field", "Swimming", "Cheer", "Tennis", "Badminton",
  "Lacrosse", "Water Polo", "Multisport",
].map((s) => ({ label: s, value: s }));

export const LEVEL_OPTIONS = [
  { label: "9th Grade", value: "9th Grade" },
  { label: "JV", value: "JV" },
  { label: "Varsity", value: "Varsity" },
];

// Schedule page → Filters popover → Season.
export const SCHEDULE_SEASON_FILTERS = ["Fall", "Winter", "Spring", "Summer"].map((s) => ({ label: s, value: s }));
