import type { ReactNode } from "react";
import BackLink from "@/components/common/back-link";
import InfoCard from "@/components/common/info-card";
import PageHeading from "@/components/common/page-heading";

// Field styles on these pages (Figma 3.7–3.9): white Inter Medium 16/24 labels, muted 14/24 hints.
export const FIELD_LABEL = "text-white leading-6";
export const FIELD_HINT = "text-[#a8a8b2] leading-6";

interface TeamFormPageProps {
  back: { href: string; label: string };
  title: string;
  // "Boys Basketball · Twin Lakes Tigers".
  description: string;
  // The side column's note, e.g. "What happens next?".
  info: { title: string; body: string };
  // The section cards.
  children: ReactNode;
  // The fixed bottom action bar (WizardFooter).
  footer: ReactNode;
}

// The full-page team forms (Figma 3.7 Edit team, 3.8 Add player, 3.9 Add staff member): back link, the title with
// the team under it, the section cards with a note beside them, and the bottom action bar.
export default function TeamFormPage({ back, title, description, info, children, footer }: TeamFormPageProps) {
  return (
    // Room under the cards for the fixed 80px action bar.
    <div className="flex flex-col gap-10 pb-24">
      <BackLink href={back.href} label={back.label} />
      <PageHeading title={title} description={description} descriptionClassName="leading-[26px] max-w-none" />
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
