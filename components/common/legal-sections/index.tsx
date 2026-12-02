import { cn } from "@/utils/cn";
import type { LegalSection } from "@/utils/types/sponsor-profile";

// One numbered section, then its lettered subsections under it.
function Section({ section, nested = false }: { section: LegalSection; nested?: boolean }) {
  return (
    <section className={cn("flex flex-col gap-2", nested && "pl-4 border-l border-[#2a2a2a]")}>
      {nested ? (
        <h4 className="text-[15px] font-semibold text-white">{section.heading}</h4>
      ) : (
        <h3 className="text-base font-bold text-white">{section.heading}</h3>
      )}
      {section.paragraphs.map((text, i) => (
        <p key={i}>{text}</p>
      ))}
      {section.bullets.length > 0 && (
        <ul className="list-disc pl-5 flex flex-col gap-1">
          {section.bullets.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>
      )}
      {section.subsections?.map((sub, i) => (
        <Section key={i} section={sub} nested />
      ))}
    </section>
  );
}

interface LegalSectionsProps {
  sections: LegalSection[];
  className?: string;
}

// A legal text's sections (heading, paragraphs, bullets, subsections) on a dark card: the sign-up terms, the
// Affiliate Program agreement and terms, the autopay terms.
export default function LegalSections({ sections, className }: LegalSectionsProps) {
  return (
    <div className={cn("flex flex-col gap-5 text-[15px] leading-[1.6] text-[#d4d4d4]", className)}>
      {sections.map((section, i) => (
        <Section key={i} section={section} />
      ))}
    </div>
  );
}

// "January 1, 2027" for a legal text's effective date (a calendar date, read in UTC).
export const effectiveOn = (date: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
