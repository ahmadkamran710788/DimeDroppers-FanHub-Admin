import * as yup from "yup";
import { MESSAGE_MAX, TITLE_MAX } from "@/components/organization/communications/data";

// New Announcement: a title and a message always; a team when it goes to one team's followers.
export const announcementSchema = yup.object({
  sendTo: yup.string().oneOf(["followers", "organization"]).required(),
  followers: yup.string().when("sendTo", {
    is: "followers",
    then: (s) => s.required("Choose who to send it to"),
  }),
  teamId: yup.string().when(["sendTo", "followers"], {
    is: (sendTo: string, followers: string) => sendTo === "followers" && followers === "team",
    then: (s) => s.required("Choose a team"),
  }),
  title: yup.string().trim().required("Title is required").max(TITLE_MAX, `Use ${TITLE_MAX} characters or fewer`),
  message: yup.string().trim().required("Message is required").max(MESSAGE_MAX, `Use ${MESSAGE_MAX} characters or fewer`),
});
