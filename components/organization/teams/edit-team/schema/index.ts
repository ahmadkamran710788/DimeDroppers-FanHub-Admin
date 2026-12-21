import * as yup from "yup";

// Edit team (Figma 3.7): the fields the teams API saves. Level is required on this page, as in the design.
export const editTeamPageSchema = yup.object({
  name: yup.string().trim().required("Team name is required").max(120, "Keep the team name under 120 characters"),
  sport: yup.string().required("Sport is required"),
  gender: yup.string(),
  level: yup.string().required("Level is required"),
});
