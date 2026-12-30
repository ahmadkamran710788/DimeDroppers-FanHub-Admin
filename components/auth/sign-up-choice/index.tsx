import Link from "next/link";
import { Briefcase, Building2 } from "lucide-react";
import { routes } from "@/utils/routes";
import AuthCard, { AUTH_LINK } from "@/components/auth/auth-card";
import ChoiceCard, { type Choice } from "@/components/auth/sign-up-shared/choice-card";

const CHOICES: Choice[] = [
  {
    href: routes.ui.organizationType,
    icon: <Building2 className="size-6" strokeWidth={1.7} aria-hidden />,
    circle: "bg-[#4338ca]",
    ctaColor: "text-[#8ea2ff]",
    title: "I’m an organization",
    description:
      "Tournaments, schools, club teams and leagues. Build your Fan Hub, find sponsors and fund your needs.",
    cta: "Sign up as an organization →",
  },
  {
    href: routes.ui.sponsorSignUp,
    icon: <Briefcase className="size-6" strokeWidth={1.7} aria-hidden />,
    circle: "bg-[#be185d]",
    ctaColor: "text-[#f9a8d4]",
    title: "I’m a sponsor",
    description: "Brands and local businesses. Find organizations, activate sponsorship packages and fund needs.",
    cta: "Sign up as a sponsor →",
  },
];

// The sign-up entry point (from "Create one" on the sign-in page): pick an organization or a sponsor
// account. An organization then picks its kind; a sponsor goes straight to its sign-up.
export default function SignUpChoice() {
  return (
    <AuthCard size="lg" aria-labelledby="choose-title" className="gap-[26px]">
      <div className="flex flex-col gap-2">
        <h1 id="choose-title" className="font-display font-black text-[40px] uppercase leading-none text-white">
          Create an account
        </h1>
        <p className="text-[#a1a1aa]">How will you use Dime Fan Hub?</p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
        {CHOICES.map((choice) => (
          <ChoiceCard key={choice.href} choice={choice} />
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
