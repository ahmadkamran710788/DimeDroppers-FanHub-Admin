import * as yup from "yup";

// Limits from the schedule API (title / opponent 300, location 500, court 100 characters).
const TITLE_MAX = 300;
const LOCATION_MAX = 500;
const COURT_MAX = 100;

// Required as marked in the design: Title, Opponent, Date, Start time (unless all-day) and Venue.
export const gameFormSchema = yup.object({
  title: yup.string().trim().required("Title is required").max(TITLE_MAX, `Keep it under ${TITLE_MAX} characters`),
  opponent: yup
    .string()
    .trim()
    .required("Opponent is required")
    .max(TITLE_MAX, `Keep it under ${TITLE_MAX} characters`),
  // The backend matches the teams of a picked organisation by sport, so it's needed then.
  sports: yup.string().test("needed-for-match", "Pick the sport to match the teams", function (sports) {
    const { opponentSchool } = this.parent as { opponentSchool?: unknown };
    return !opponentSchool || Boolean(sports?.trim());
  }),
  date: yup.string().required("Date is required"),
  isAllDay: yup.boolean(),
  startTime: yup.string().when("isAllDay", {
    is: true,
    then: (s) => s.optional(),
    otherwise: (s) => s.required("Start time is required"),
  }),
  // "HH:MM" strings compare in time order.
  endTime: yup.string().test("after-start", "End time must be after the start time", function (endTime) {
    const { startTime, isAllDay } = this.parent as { startTime?: string; isAllDay?: boolean };
    if (isAllDay || !endTime || !startTime) return true;
    return endTime > startTime;
  }),
  location: yup
    .string()
    .trim()
    .required("Venue is required")
    .max(LOCATION_MAX, `Keep it under ${LOCATION_MAX} characters`),
  court: yup.string().trim().max(COURT_MAX, `Keep it under ${COURT_MAX} characters`),
});
