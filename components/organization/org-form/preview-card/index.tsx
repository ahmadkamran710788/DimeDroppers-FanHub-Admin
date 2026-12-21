import Image from "next/image";
import { MapPin, ShieldCheck } from "lucide-react";
import { cn } from "@/utils/cn";
import { ORG_TYPE_OPTIONS, SPORT_OPTIONS, labelOf, type OrgFormState } from "@/components/organization/org-form/form";

// Converts "#0B6F81" → "rgba(11, 111, 129, <alpha>)". Falls back to black on bad input.
function hexToRgba(hex: string, alpha: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return `rgba(0, 0, 0, ${alpha})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

interface PreviewCardProps {
  form: OrgFormState;
  logoUrl: string | null;
  title?: string;
  subtitle?: string;
  // The organization type / location / conference rows under the hero (the Setup Wizard's preview).
  // The Profile page's "Fan Hub preview" shows the hero only.
  showDetails?: boolean;
  className?: string;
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
}: PreviewCardProps) {
  const initials = form.organizationName
    ? form.organizationName.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "TL";

  return (
    // `isolate`, not a backdrop blur: behind the card is only the already-blurred page background.
    <div className={cn("w-full rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff14]", className)}>
      <div className="flex flex-col gap-2">
        {/* Sofia's "normal" line height is 34px at 28px in Figma; the browser's comes out 33px. */}
        <h3 className="font-display font-extrabold text-[28px] leading-[34px] uppercase text-white">{title}</h3>
        {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
      </div>

      {/* The hero: the crowd photo under the primary colour (70% at the top, solid past the bottom), and a 2px
          white 20% line drawn inside the edge, over the photo. */}
      <div
        className="rounded-[12px] p-6 outline-2 outline-solid -outline-offset-2 outline-[#ffffff33]"
        style={{
          backgroundImage: `linear-gradient(180deg, ${hexToRgba(form.primaryColor, 0.7)} 0%, ${hexToRgba(
            form.primaryColor,
            1
          )} 112.02%), url(/images/preview-bg.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex flex-col gap-4">
          {/* The logo on 15% white glass with a 2px white 50% ring; the logo itself 66x69, 4.6px below the middle. */}
          <div className="relative size-24 shrink-0 rounded-full overflow-hidden bg-[#ffffff26] backdrop-blur-[24px] outline-2 outline-solid -outline-offset-2 outline-[#ffffff80] flex items-center justify-center">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- signed S3 link
              <img
                src={logoUrl}
                alt="Team logo"
                className="absolute left-1/2 top-1/2 w-[65.818px] h-[69.191px] -translate-x-1/2 -translate-y-1/2 mt-[4.6px] object-contain"
              />
            ) : (
              <span className="text-white text-[32px] leading-none">{initials}</span>
            )}
          </div>
          <h4 className="font-display font-extrabold text-[40px] leading-[48px] lg:text-[56px] lg:leading-[68px] uppercase text-white w-full break-words">
            {form.organizationName || "Twin Lakes Academy Middle School"}
          </h4>

          {/* Figma's 0-high "Vector 7": a 2px line fading out from the middle, centred on the row. */}
          <div className="relative h-0 w-full">
            <Image
              src="/icons/preview-separator.svg"
              alt=""
              width={252}
              height={2}
              className="absolute inset-x-0 -top-px w-full h-[2px]"
            />
          </div>

          {form.sport && (
            <div className="flex items-center gap-2">
              <Image src="/icons/icon-dribbble.svg" alt="" width={24} height={24} className="shrink-0" />
              <span className="text-sm font-medium leading-[normal] text-white">
                {SPORT_OPTIONS.find((o) => o.value === form.sport)?.label}
              </span>
            </div>
          )}
        </div>
      </div>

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
