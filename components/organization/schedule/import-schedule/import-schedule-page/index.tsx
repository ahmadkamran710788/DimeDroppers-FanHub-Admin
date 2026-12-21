"use client";

import BackLink from "@/components/common/back-link";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import ImportScheduleContent from "@/components/organization/schedule/import-schedule";
import { importVariantOf, PAGE_DESCRIPTION } from "@/components/organization/schedule/import-schedule/data";
import { useAuth } from "@/context/auth";
import { routes } from "@/utils/routes";

// Dashboard Schedule → Import schedule (Figma 2.5a School, 2.5b League, 2.5c Tournament, 2.5d Club team): a back
// link, the title with a line for the organisation's type, then the import cards. The footer (Cancel, Import)
// is drawn by the content, which knows what's ready to import.
export default function ImportSchedulePage() {
  const { org } = useAuth();
  // Right after sign-in /me hasn't answered yet and the type isn't known: wait for it rather than show one
  // type's screen and swap. An organisation with no type set gets the school screen.
  const profileLoaded = !!org && "organizationType" in org;
  const variant = profileLoaded ? (importVariantOf(org.organizationType) ?? "school") : null;

  return (
    <div className="flex flex-col gap-10 pb-20">
      <BackLink href={routes.ui.schedule} label="Back to Schedule" />
      {variant ? (
        <>
          <PageHeading
            title="Import schedule"
            description={PAGE_DESCRIPTION[variant]}
            descriptionClassName="leading-[26px] max-w-none"
          />
          <ImportScheduleContent key={variant} variant={variant} />
        </>
      ) : (
        <Loader />
      )}
    </div>
  );
}
