import Image from "next/image";
import { MapPin, ShieldCheck } from "lucide-react";
import FanHubHero from "@/components/organization/fanhub-hero";
import { cn } from "@/utils/cn";
import { ORG_TYPE_OPTIONS, SPORT_OPTIONS, labelOf, type OrgFormState } from "@/components/organization/org-form/form";

interface PreviewCardProps {
  form: OrgFormState;
  logoUrl: string | null;
  title?: string;
  subtitle?: string;
  // The organization type / location / conference rows under the hero (the Setup Wizard's preview).
  // The Profile page's "Fan Hub preview" shows the hero only.
  showDetails?: boolean;
  className?: string;
  // The title's line, e.g. the Profile page's 36px (Figma 9.1).
  titleClassName?: string;
  // The sport line's type under the hero's divider (see FanHubHero).
  sportClassName?: string;
}

// How the organization's Fan Hub looks to fans (redesign "Fan Hub preview"): the brand-tinted hero with the
// logo, name and sport. Used by the Setup Wizard and the Profile page.
export default function PreviewCard({
  form,
  logoUrl,
  title = "Preview",
  subtitle,
  showDetails = true,
  className,
  titleClassName,
  sportClassName,
}: PreviewCardProps) {
  const initials = form.organizationName
    ? form.organizationName.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "TL";

  return (
    // `isolate`, not a backdrop blur: behind the card is only the already-blurred page background.
    <div className={cn("w-full rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff14]", className)}>
      <div className="flex flex-col gap-2">
        {/* Sofia's "normal" line height is 34px at 28px in Figma; the browser's comes out 33px. */}
        <h3 className={cn("font-display font-extrabold text-[28px] leading-[34px] uppercase text-white", titleClassName)}>{title}</h3>
        {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
      </div>

      <FanHubHero
        name={form.organizationName || "Twin Lakes Academy Middle School"}
        logoUrl={logoUrl}
        initials={initials}
        color={form.primaryColor}
        sport={
          form.sport
            ? { label: SPORT_OPTIONS.find((o) => o.value === form.sport)?.label ?? form.sport, icon: "/icons/icon-dribbble.svg" }
            : null
        }
        sportClassName={sportClassName}
      />

      {showDetails && (
        <div className="flex flex-col gap-4">
          {form.organizationType && (
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-6 h-6 text-white shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <span className="text-base font-semibold text-white">Organization Type</span>
                <span className="text-base font-normal text-white">{labelOf(ORG_TYPE_OPTIONS, form.organizationType)}</span>
              </div>
            </div>
          )}
          {(form.streetAddress || form.city || form.state || form.zipCode) && (
            <div className="flex items-start gap-2">
              <MapPin className="w-6 h-6 text-white shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <span className="text-base font-semibold text-white">Location</span>
                <span className="text-base font-normal text-white">
                  {[form.streetAddress, form.city, form.state, form.zipCode].filter(Boolean).join(", ")}
                </span>
              </div>
            </div>
          )}
          {form.conference && (
            <div className="flex items-start gap-2">
              <Image src="/icons/icon-help.svg" alt="" width={24} height={24} className="shrink-0 mt-0.5 opacity-80" />
              <div className="flex flex-col gap-2">
                <span className="text-base font-semibold text-white">Conference\League</span>
                <span className="text-base font-normal text-white">{form.conference}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
