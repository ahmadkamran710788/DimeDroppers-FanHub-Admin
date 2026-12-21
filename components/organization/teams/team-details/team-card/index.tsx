import Image from "next/image";
import FanHubHero from "@/components/organization/fanhub-hero";

interface TeamCardProps {
  name: string;
  logoUrl: string | null;
  initials: string;
  color: string;
  sport: { label: string; icon: string };
  // "Twin Lakes Tigers · 8th Grade · Winter 2026."
  information: string;
}

// Figma 3.4 "Card · Team": the Fan Hub hero for the team, then the Information line under it.
export default function TeamCard({ name, logoUrl, initials, color, sport, information }: TeamCardProps) {
  return (
    <section className="w-full rounded-[8px] p-6 flex flex-col gap-4 overflow-hidden bg-[#ffffff14] backdrop-blur-[24px]">
      <h3 className="font-display font-extrabold text-[28px] leading-[34px] uppercase text-white">Team</h3>
      <FanHubHero name={name} logoUrl={logoUrl} initials={initials} color={color} sport={sport} />
      <div className="flex items-start gap-2 text-white">
        <Image src="/icons/icon-info-24.svg" alt="" width={24} height={24} className="shrink-0" />
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <p className="text-base font-semibold leading-6">Information</p>
          <p className="text-xs leading-[19px] break-words">{information}</p>
        </div>
      </div>
    </section>
  );
}
