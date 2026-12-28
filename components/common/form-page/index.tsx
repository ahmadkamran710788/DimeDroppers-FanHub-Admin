import type { ReactNode } from "react";
import BackLink from "@/components/common/back-link";
import InfoCard from "@/components/common/info-card";
import PageHeading from "@/components/common/page-heading";
import { cn } from "@/utils/cn";

// Field styles on these pages (Teams 3.7–3.9, Buy Tickets 10.3–10.4): white Inter Medium 16/24 labels, muted 14/24 hints.
export const FIELD_LABEL = "text-white leading-6";
export const FIELD_HINT = "text-[#a8a8b2] leading-6";

interface FormPageProps {
  back: { href: string; label: string };
  title: string;
  // "Boys Basketball · Twin Lakes Tigers", or a campaign's name.
  description: string;
  // The side column's note, e.g. "What happens next?".
  info: { title: string; body: string };
  // The section cards.
  children: ReactNode;
  // The fixed bottom action bar (WizardFooter).
  footer: ReactNode;
  // The line under the title: 24px tall on Teams and Buy Tickets.
  descriptionClassName?: string;
  // Buttons beside the title, e.g. Add player's "Save & Add Another Player" (Figma 3.8).
  actions?: ReactNode;
}

// The full-page forms (Teams 3.7 Edit team, 3.8 Add player, 3.9 Add staff member; Buy Tickets 10.3 Create and 10.4
// Edit campaign): back link, the title with what it is for under it, the section cards with a note beside them, and
// the bottom action bar.
export default function FormPage({ back, title, description, info, children, footer, descriptionClassName = "leading-6", actions }: FormPageProps) {
  return (
    // Room under the cards for the fixed 80px action bar.
    <div className="flex flex-col gap-10 pb-24">
      <BackLink href={back.href} label={back.label} />
      <PageHeading title={title} description={description} descriptionClassName={cn(descriptionClassName, "max-w-none")} actions={actions} />
      <div className="flex flex-col xl:flex-row xl:items-start gap-10">
        <div className="flex-1 min-w-0 flex flex-col gap-10">{children}</div>
        {/* Figma's 348 beside the 736 form, like the Team detail side column: wider screens keep that ratio, never
            under 348, so at 1440 it is exactly 348. */}
        <InfoCard title={info.title} className="w-full xl:w-[max(348px,calc((100%_-_40px)*348/1084))] shrink-0">
          {info.body}
        </InfoCard>
      </div>
      {footer}
    </div>
  );
}
