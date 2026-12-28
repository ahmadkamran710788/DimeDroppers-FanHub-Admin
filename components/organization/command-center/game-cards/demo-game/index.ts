import type { LiveGame } from "@/utils/types/command-center";

// TEMPORARY: a sample live game shown first in Live Games during `next dev` only (config.isDev), to check
// the card's layout. Never in a production build. Remove once real live games are easy to test with.
export const DEMO_LIVE_GAME: LiveGame = {
  id: "demo-live-game",
  title: "Demo · Wildcats vs Ridgeview Hawks",
  start: new Date().toISOString(),
  utcTime: new Date().toISOString(),
  isAllDay: false,
  matchStatus: "live",
  home: { id: null, name: "Wildcats", logoUrl: null },
  away: { id: null, name: "Ridgeview Hawks", logoUrl: null },
  live: {
    homePoints: 48,
    awayPoints: 44,
    currentPeriod: 3,
    periodFormat: "QUARTERS",
    gameClockSeconds: 5 * 60 + 12,
    isTimerRunning: true,
    startedAt: new Date().toISOString(),
    endedAt: null,
    viewers: 128,
  },
};
