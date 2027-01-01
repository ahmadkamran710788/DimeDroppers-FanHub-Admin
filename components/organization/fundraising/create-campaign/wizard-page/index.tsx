import type { ReactNode } from "react";
import InfoCard from "@/components/common/info-card";
import PageHeading from "@/components/common/page-heading";

interface WizardPageProps {
  // The stepper, where FormPage has its back link.
  stepper: ReactNode;
  title: string;
  description: string;
  info: { title: string; body: string };
  children: ReactNode;
  footer: ReactNode;
}

// Figma 15.4a–e: FormPage's layout (the title, the section cards with the "What happens next?" note beside them and the
// fixed action bar, 40px apart) with the stepper on top instead of the back link.
export default function WizardPage({ stepper, title, description, info, children, footer }: WizardPageProps) {
  return (
    // Room under the cards for the fixed 80px action bar.
    <div className="flex flex-col gap-10 pb-24">
      {stepper}
      <PageHeading title={title} description={description} descriptionClassName="leading-6 max-w-none" />
      <div className="flex flex-col xl:flex-row xl:items-start gap-10">
        <div className="flex-1 min-w-0 flex flex-col gap-10">{children}</div>
        {/* As on FormPage: Figma's 348 beside the 736 form, never under 348. */}
        <InfoCard title={info.title} className="w-full xl:w-[max(348px,calc((100%_-_40px)*348/1084))] shrink-0">
          {info.body}
        </InfoCard>
      </div>
      {footer}
    </div>
  );
}
