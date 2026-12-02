import Image from "next/image";
import { ChartNoAxesColumn, CirclePlay, Star, Users } from "lucide-react";

const FEATURE_ICON = { className: "size-[18px] text-[#e879f9]", strokeWidth: 1.8, "aria-hidden": true } as const;

const FEATURES = [
  { label: "Live games & highlights", icon: <CirclePlay {...FEATURE_ICON} /> },
  { label: "Stats & analytics", icon: <ChartNoAxesColumn {...FEATURE_ICON} /> },
  { label: "Sponsorships & funding", icon: <Users {...FEATURE_ICON} /> },
  { label: "Digital collectibles", icon: <Star {...FEATURE_ICON} /> },
];

// Left half of the sign-in: the player photo under a dark fade, the Dime Droppers logo, the pitch and what the
// platform offers. From lg up only; a phone opens straight on the form.
export default function HeroPanel() {
  return (
    <section
      aria-label="About Dime Droppers"
      className="relative hidden lg:flex lg:flex-[1.1_1_520px] min-h-[560px] overflow-hidden flex-col justify-between gap-10 px-14 py-12 bg-[#0b0614]"
    >
      <Image
        src="/images/auth/sign-in-player.jpg"
        alt=""
        fill
        sizes="55vw"
        className="object-cover object-[center_20%] pointer-events-none"
      />
      <span
        aria-hidden
        className="absolute inset-0 pointer-events-none bg-[image:linear-gradient(180deg,rgba(7,7,11,0.55)_0%,rgba(7,7,11,0.05)_30%,rgba(7,7,11,0.35)_55%,rgba(7,7,11,0.94)_100%),linear-gradient(90deg,rgba(7,7,11,0)_70%,rgba(7,7,11,0.6)_100%)]"
      />

      <div className="relative flex items-center justify-between gap-4">
        <Image
          src="/images/auth/dime-droppers-logo-panel.png"
          alt="Dime Droppers"
          width={290}
          height={74}
          className="w-[200px] h-auto"
        />
        {/* No backdrop blur: a solid enough fill reads the same over the photo without the blur's cost. */}
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[rgba(7,7,11,0.7)] px-3 py-1.5 text-[13px] text-[#e4e4e7]">
          <span className="size-2 rounded-full bg-[#22c55e]" aria-hidden />
          For organizations &amp; sponsors
        </span>
      </div>

      <div className="relative flex flex-col gap-[22px] max-w-[560px]">
        <p className="m-0 font-sans italic font-extrabold text-[54px] leading-[1.05] tracking-[-1.5px] text-white">
          Play. Support.
          <br />
          <span className="bg-[image:linear-gradient(90deg,#c084fc,#ec4899)] bg-clip-text text-transparent pr-1.5">
            Get Rewarded.
          </span>
        </p>
        <p className="m-0 text-lg leading-[1.6] text-[#e4e4e7]">
          The ultimate platform for youth sports — games, sponsorships, fan engagement, and digital collectibles.
        </p>
        <ul className="m-0 grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-[14px] border-t border-white/15 pt-[18px]">
          {FEATURES.map((feature) => (
            <li key={feature.label} className="flex items-center gap-2.5">
              <span className="size-[38px] shrink-0 rounded-[10px] border border-white/15 bg-[rgba(18,18,23,0.8)] flex items-center justify-center">
                {feature.icon}
              </span>
              <span className="text-[13px] font-medium leading-[1.35] text-[#f4f4f5]">{feature.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
