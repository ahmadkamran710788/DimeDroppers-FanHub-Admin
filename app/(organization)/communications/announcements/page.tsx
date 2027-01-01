import { redirect } from "next/navigation";
import { routes } from "@/utils/routes";

// The announcements list is a tab of Communications.
export default function Page() {
  redirect(routes.ui.communicationsAnnouncements);
}
