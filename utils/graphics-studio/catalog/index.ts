// The Sports templates: 8 kinds of post × 8 looks = 64. A port of the developer's catalog.js, kept line for
// line so every template starts with the same text, dates and colours. Every sample is fictional.

import type { Design, FormatKey, KitData } from "@/utils/graphics-studio/types";

// school, team, mark, sport, primary, secondary, accent, photo, athlete, position, ours, theirs, opponent,
// venue, award, stats, event, date, time, college
type TeamRow = [
  string, string, string, string, string, string, string, number, string, string,
  string, string, string, string, string, string, string, string, string, string,
];

const categories = ["Game Day", "Score Update", "Daily Schedule", "Weekly Schedule", "Season Schedule", "Award", "Commitment", "Announcement"];
const packs = ["Afterburn", "Courtside", "Heritage", "Flash", "Letterman", "Breakaway", "Press Box", "Tidal"];
// label, width, height, ratio
const sizes: Record<Exclude<FormatKey, "phone">, [string, number, number, string]> = {
  portrait: ["Portrait", 1080, 1350, "4:5"],
  square: ["Square", 1080, 1080, "1:1"],
  story: ["Story", 1080, 1920, "9:16"],
  wide: ["Wide", 1920, 1080, "16:9"],
};
const teams: TeamRow[] = [
  ["Westbrook", "Wolves", "W", "Football", "#ff6320", "#111117", "#f7f3e9", 0, "Jalen Brooks", "#7  •  Quarterback", "28", "14", "Ridgeview", "Mason Field", "Offensive MVP", "4 TDs   /   318 passing yards", "Friday Night", "Fri, Oct 8", "7:00 PM", "Coastal State"],
  ["Eastview", "Lions", "E", "Basketball", "#1748e8", "#081b56", "#f5f6ff", 1, "Mia Carter", "#23  •  Guard", "68", "54", "Central", "Fieldhouse", "Player of the Game", "24 PTS   /   8 REB   /   6 AST", "Senior Night", "Fri, Feb 12", "6:30 PM", "Lakeview University"],
  ["Pinecrest", "Falcons", "P", "Soccer", "#07593e", "#092f26", "#f9f6e9", 2, "Elena Cruz", "#11  •  Forward", "3", "1", "Lakewood", "Memorial Field", "All-District", "First team   /   18 goals", "Open Tryouts", "Tue, Sep 14", "4:30 PM", "Western College"],
  ["Summit", "Tigers", "S", "Track & Field", "#7035d7", "#220e46", "#ffb7f4", 6, "Amara Jones", "100 m  •  Sprints", "86", "72", "Lincoln", "Track Complex", "Athlete of the Week", "100 m   /   11.82   /   School record", "Team Meeting", "Fri, Apr 16", "5:00 PM", "Valley State"],
  ["Brookfield", "Cardinals", "B", "Baseball", "#bc2134", "#37121f", "#fff4dc", 3, "Diego Reyes", "#9  •  Shortstop", "7", "3", "Northside", "Ballpark", "First Team", "All-Conference   /   Shortstop", "Opening Day", "Thu, Mar 25", "4:00 PM", "Pacific University"],
  ["Northgate", "Hornets", "N", "Volleyball", "#ffca22", "#181715", "#fffdf4", 5, "Avery Kim", "#8  •  Setter", "3", "2", "Westfield", "Main Gym", "Team MVP", "42 assists   /   12 digs   /   4 aces", "Tryouts", "Mon, Aug 9", "3:30 PM", "Great Lakes College"],
  ["Oak Hill", "Hawks", "O", "Basketball", "#dc233e", "#19181c", "#ece9e1", 4, "Marcus Ellis", "#5  •  Guard", "84", "79", "Fairview", "Arena", "Player of the Year", "Senior   /   22.4 points per game", "White Out", "Sat, Jan 16", "7:30 PM", "Port City State"],
  ["Bayside", "Sharks", "B", "Lacrosse", "#00cbbf", "#062d38", "#edfffa", 7, "Owen Clark", "#14  •  Attack", "12", "8", "Stone Creek", "Stadium", "All-State", "First team   /   48 goals", "Youth Clinic", "Fri, Apr 23", "5:30 PM", "Northern University"],
];
const notes = ["Wear your school colors. Gates open at 6 PM.", "Celebrate our senior class before tipoff.", "Bring cleats, shin guards and water.", "All athletes and families are invited.", "Join us for the ceremonial first pitch.", "Bring court shoes and a water bottle.", "Wear white and fill the student section.", "Skills and drills for grades 4–8."];
const rivals = ["Central", "Lakeside", "Valley Prep", "Westfield", "Hillcrest", "Ridgeview", "Kingston", "Fairview", "Piedmont", "Greenville", "River Bend", "East Ridge"];
const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
// The three schedule kinds, and how many rows one page of each holds.
const schedule = (k: number) => k >= 2 && k <= 4;
const capacity = (k: number) => ({ 2: 5, 3: 7, 4: 12 } as Record<number, number>)[k] || 1;

// The starting design for kind `k` in look `p`.
function make(k: number, p: number, format: FormatKey = "portrait"): Design {
  const [school, team, mark, sport, primary, secondary, accent, photo, athlete, position, ours, theirs, opponent, venue, award, stats, event, date, time, college] = teams[p];
  const brand = { school, team, mark, primary, secondary, accent, logo: "" };
  const sponsor = { enabled: false, tag: "Presented by", name: "", logo: "" };
  // The developer's own date format; kept as written so the sample dates stay the same.
  const baseDate = new Date(date + " 2027 12:00:00 GMT");
  const day = (n: number) => new Date(+baseDate + 86400000 * n);
  const start = 1 - (((baseDate.getUTCDay() + 6) % 7) + 1);
  const byWeek = (i: number) => day(start + [0, 1, 2, 4, 4, 5, 6][i]);
  let rows: string[][] = [];
  if (schedule(k)) {
    rows = Array.from({ length: [0, 0, 4, 6, 12][k] }, (_, i) => {
      const away = [1, 3, 4, 7, 9, 11].includes(i);
      const when =
        k === 2
          ? ["3:30 PM", "4:15 PM", "5:30 PM", "7:00 PM"][i]
          : k === 3
            ? byWeek(i).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }) + " " + byWeek(i).getUTCDate()
            : fmt(day((i - 6) * 7));
      let detail = ["JV", "Varsity", "JV", "Varsity", "Varsity", "JV", "Varsity"][i];
      if (k === 3) detail = ["4:00 PM", "4:30 PM", "6:00 PM", "5:00 PM", "7:00 PM", "1:00 PM", "4:00 PM"][i];
      if (k === 4) detail = time;
      return [when, (away ? "at " : "vs ") + rivals[(i + p) % rivals.length], detail];
    });
  }
  const text: Record<string, string> = {
    sport,
    title: ["Game Day", ["Final Score", "Final Score", "Full Time", "Meet Result", "Final", "Final Score", "Halftime", "Final Score"][p], "Today's Schedule", "Weekly Schedule", "Season Schedule", award, "Committed", event][k],
  };
  if (k === 0) Object.assign(text, { versus: p === 6 ? "at" : "vs", opponent, date, time, venue: p === 6 ? opponent + " " + venue : venue });
  if (k === 1) Object.assign(text, { ours, theirs, opponent, note: [date, venue].join("    /    ") });
  if (k === 2) text.period = baseDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  if (k === 3) text.period = fmt(day(start)) + " – " + fmt(day(start + 6)) + ", 2027";
  if (k === 4) text.period = p === 1 || p === 6 ? "2026 – 2027" : "2027 Varsity";
  if (k === 5) Object.assign(text, { athlete, position, stats });
  if (k === 6) Object.assign(text, { athlete, college, position, year: "Class of 2027" });
  if (k === 7) Object.assign(text, { date, time, venue, body: notes[p] });
  return {
    version: 1,
    title: categories[k] + " · " + packs[p],
    k,
    p,
    format,
    brand,
    sponsor,
    text,
    rows,
    media: { photo, src: "", type: "image", mode: schedule(k) ? "graphic" : "photo", x: 50, y: [7, 32, 0, 21, 1, 7, 6, 0][p], zoom: 100, mono: p === 6, tint: 0 },
    opponentLogo: "",
    font: "pack",
    caseStyle: "pack",
    page: 0,
  };
}

// The library's order: 24 picked [kind, look] pairs first, then the rest.
const featured: [number, number][] = [[0, 0], [1, 1], [3, 2], [5, 3], [6, 4], [7, 5], [0, 6], [1, 7], [2, 4], [4, 0], [5, 1], [0, 2], [1, 5], [6, 6], [7, 7], [2, 3], [5, 0], [3, 1], [6, 2], [0, 3], [1, 4], [4, 5], [2, 6], [5, 7]];
const all: [number, number][] = [...featured];
for (let i = 0; i < 8; i++)
  for (let j = 0; j < 8; j++) {
    const n = (i + j * 3) % 8;
    if (!all.some(([k, p]) => p === j && k === n)) all.push([n, j]);
  }

// Puts a brand kit's names and colours on a design.
function withBrand(d: Design, b?: KitData | null): Design {
  if (b) {
    d.brand = { ...b.brand };
    d.sponsor = { ...b.sponsor };
  }
  return d;
}

export const Catalog = { categories, packs, sizes, teams, schedule, capacity, make, all, withBrand };
