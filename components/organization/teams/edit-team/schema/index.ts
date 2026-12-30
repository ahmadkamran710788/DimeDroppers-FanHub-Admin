import * as yup from "yup";

// Edit team (Figma 3.7): the fields the teams API saves. Level is required on this page, as in the design.
export const editTeamPageSchema = yup.object({
  name: yup.string().trim().required("Team name is required").max(120, "Keep the team name under 120 characters"),
  shortName: yup.string().trim().max(10, "Short name must be at most 10 characters"),
  sport: yup.string().required("Sport is required"),
  gender: yup.string(),
  level: yup.string().required("Level is required"),
  season: yup.string().trim().max(50, "Season must be at most 50 characters"),
});
