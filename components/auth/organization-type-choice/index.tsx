import Link from "next/link";
import { GraduationCap, Network, Trophy, Users } from "lucide-react";
import { routes } from "@/utils/routes";
import AuthCard, { AUTH_LINK } from "@/components/auth/auth-card";
import ChoiceCard, { type Choice } from "@/components/auth/sign-up-shared/choice-card";
import type { OrgSignUpType } from "@/utils/types/auth";

const ICON = { className: "size-6", strokeWidth: 1.7, "aria-hidden": true } as const;
const CTA = "Continue →";

const TYPES: (Omit<Choice, "href" | "cta"> & { type: OrgSignUpType })[] = [
  {
    type: "SCHOOL",
    icon: <GraduationCap {...ICON} />,
    circle: "bg-[#2563eb]",
    ctaColor: "text-[#8ea2ff]",
    title: "School",
    description: "High schools and middle schools with one or more teams.",
  },
  {
    type: "LEAGUE",
    icon: <Trophy {...ICON} />,
    circle: "bg-[#7c3aed]",
    ctaColor: "text-[#8ea2ff]",
    title: "League",
    description: "Leagues with teams playing a regular season schedule.",
  },
  {
    type: "TOURNAMENT",
    icon: <Network {...ICON} />,
    circle: "bg-[#be185d]",
    ctaColor: "text-[#8ea2ff]",
    title: "Tournament",
    description: "Tournament operators running events, brackets and courts.",
  },
  {
    type: "CLUB_TEAM",
    icon: <Users {...ICON} />,
    circle: "bg-[#0f766e]",
    ctaColor: "text-[#8ea2ff]",
    title: "Club Team",
    description: "Travel and club teams across age groups.",
  },
];

// After "I'm an organization": pick the kind of organization, then its sign-up opens with that type set (the
// sign-up no longer asks for it).
export default function OrganizationTypeChoice() {
  return (
    <AuthCard size="xl" aria-labelledby="org-type-title" className="gap-[26px]">
      <Link href={routes.ui.signUp} className={`${AUTH_LINK} self-start`}>
        ← Back
      </Link>
      <div className="flex flex-col gap-2">
        <h1 id="org-type-title" className="font-display font-black text-[40px] uppercase leading-none text-white">
          What kind of organization?
        </h1>
        <p className="text-[#a1a1aa]">Pick the one that fits best. We’ll set up your Fan Hub for it.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TYPES.map(({ type, ...choice }) => (
          <ChoiceCard key={type} compact choice={{ ...choice, href: routes.ui.organizationSignUpAs(type), cta: CTA }} />
        ))}
      </div>

      <p className="text-center text-[#d4d4d8]">
        Already have an account?{" "}
        <Link href={routes.ui.signIn} className={`${AUTH_LINK} whitespace-nowrap`}>
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
