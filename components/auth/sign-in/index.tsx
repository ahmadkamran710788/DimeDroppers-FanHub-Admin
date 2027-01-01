"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Lock, Mail, ShieldCheck } from "lucide-react";

import Input from "@/components/common/input";
import Button from "@/components/common/button";
import { AUTH_LINK } from "@/components/auth/auth-card";
import HeroPanel from "@/components/auth/sign-in/hero-panel";
import { GoogleIcon, MicrosoftIcon } from "@/components/auth/sign-in/brand-icons";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import { setFanhubSchoolId, setSponsorAccount } from "@/utils/auth/session";
import { getSavedSchool } from "@/utils/fanhub/get-saved-school";
import { getPostAuthRoute } from "@/utils/fanhub/get-resume-step";
import { useAuth } from "@/context/auth";
import { SUPER_ADMIN_ROLE, type AuthSession } from "@/utils/types/auth";
import { signInSchema } from "@/components/auth/schema";

interface SignInForm {
  email: string;
  password: string;
}

// The design's light fields on the dark page.
const LABEL = "text-white font-medium text-[15px]";
const FIELD = "bg-[#eef2fb] border-[#d6deef] rounded-[10px]";
// Google, Microsoft and company SSO: the design's dark outlined buttons. Kept readable while disabled.
const SSO_BUTTON =
  "h-auto min-h-12 min-w-0 px-3 rounded-[10px] border border-[#2a2a33] text-[15px] text-[#a1a1aa] disabled:opacity-100";
// "Soon" on what the API can't do yet: single sign-on and password reset have no endpoints.
const SOON =
  "rounded-full border border-[#4a3f7a] bg-[#2a2148] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[1px] text-[#d9ccff]";

function Soon() {
  return <span className={SOON}>Soon</span>;
}

interface SignInProps {
  // The footer's Terms and Privacy (loaded on the server, streamed in after the form).
  legalLinks: ReactNode;
}

// Sign-in for organisations and sponsors (design: the split sign-in in docs/ui/FanHub–Sponsor-project): the
// photo panel on the left, the form on the right. Email and password sign in through our /api/auth/signin route;
// Google, Microsoft, company SSO and "Forgot password?" show as coming soon until the API has them.
export default function SignIn({ legalLinks }: SignInProps) {
  const router = useRouter();
  const { setAuth } = useAuth();
  const [form, setForm] = useState<SignInForm>({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange =
    (field: keyof SignInForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setForm((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(await validateAndSetErrors(signInSchema, form, setErrors))) return;

    setIsSubmitting(true);
    try {
      // Same-origin proxy route (sets the httpOnly token cookies) — call it with a
      // plain fetch, not apiCall (apiCall prepends config.apiUrl for upstream calls).
      const res = await fetch(routes.api.proxyAuthSignin, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email.trim(), password: form.password }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        // e.g. 401 "Invalid email or password" — surfaced from the backend message.
        toast.error(json?.message || "Unable to sign in. Please try again.");
        return;
      }

      // org.id is the school id (= JWT schoolId claim). Seed sessionStorage so Step 1
      // updates the auto-created school instead of creating a duplicate, and populate
      // the global AuthContext so the org is available app-wide without re-fetching.
      const session = json?.data?.[0] as AuthSession | undefined;
      // The same sign-in serves sponsors: they go to the sponsor panel. Full-page navigation, so the
      // sponsor panel starts without the organisation's client state.
      if (session?.role === "SPONSOR") {
        if (session.sponsor) setSponsorAccount(session.sponsor);
        window.location.replace(routes.ui.sponsor.sponsorships);
        return;
      }
      // The super admin has one page, the Graphics Studio; a full-page navigation for the same reason.
      if (session?.role === SUPER_ADMIN_ROLE) {
        window.location.replace(routes.ui.superAdmin.graphicsStudio);
        return;
      }
      if (session?.organization?.id) {
        setFanhubSchoolId(String(session.organization.id));
        setAuth(session.organization);
      }

      const school = await getSavedSchool();
      router.replace(getPostAuthRoute(school));
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-[#07070b] text-[#f4f4f5]">
      <HeroPanel />

      <main className="flex-[1_1_480px] min-w-0 flex flex-col px-4 pt-8 pb-6 md:px-14 md:pt-10 md:pb-8 bg-[#07070b] bg-[image:radial-gradient(600px_400px_at_100%_0%,rgba(124,58,237,0.12)_0%,rgba(124,58,237,0)_70%)]">
        <p className="flex flex-wrap justify-end items-center gap-2 text-sm text-[#a1a1aa]">
          New to Dime Droppers?
          <Link href={routes.ui.signUp} className={AUTH_LINK}>
            Create an account
          </Link>
        </p>

        <section
          aria-labelledby="sign-in-title"
          className="flex-1 w-full max-w-[440px] mx-auto flex flex-col justify-center gap-[22px] py-10"
        >
          <Image
            src="/images/auth/dime-droppers-logo.png"
            alt="Dime Droppers"
            width={320}
            height={60}
            className="w-[180px] h-auto"
          />
          <div className="flex flex-col gap-2">
            <h1 id="sign-in-title" className="m-0 text-[32px] font-bold tracking-[-0.5px] text-white">
              Welcome back
            </h1>
            <p className="m-0 text-base text-[#a1a1aa]">Sign in to manage your teams, fans and sponsorships.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              label="Google"
              icon={<GoogleIcon className="opacity-60" />}
              disabled
              aria-describedby="sign-in-sso-soon"
              className={cn(SSO_BUTTON, "bg-[#101015]")}
            >
              <Soon />
            </Button>
            <Button
              label="Microsoft"
              icon={<MicrosoftIcon className="opacity-60" />}
              disabled
              aria-describedby="sign-in-sso-soon"
              className={cn(SSO_BUTTON, "bg-[#101015]")}
            >
              <Soon />
            </Button>
          </div>
          <p id="sign-in-sso-soon" className="sr-only">
            Signing in with Google, Microsoft or your company is coming soon.
          </p>

          <div aria-hidden className="flex items-center gap-3 text-[13px] text-[#71717a]">
            <span className="flex-1 h-px bg-[#24242c]" />
            or sign in with email
            <span className="flex-1 h-px bg-[#24242c]" />
          </div>

          {/* noValidate: the errors show under the fields (the design's), not as the browser's bubbles. */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[22px]">
            <Input
              label="Work email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="you@organization.com"
              autoComplete="email"
              icon={<Mail className="h-5 w-5" />}
              error={errors.email}
              labelClassName={LABEL}
              inputClassName={FIELD}
            />
            {/* "Forgot password?" sits on the Password label's row, as in the design. */}
            <div className="relative">
              <Input
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange("password")}
                placeholder="Your password"
                autoComplete="current-password"
                icon={<Lock className="h-5 w-5" />}
                error={errors.password}
                labelClassName={LABEL}
                inputClassName={FIELD}
              />
              <Button
                variant="text"
                label="Forgot password?"
                disabled
                aria-label="Forgot password? Coming soon"
                className="absolute right-0 top-0 h-6 min-w-0 gap-2 text-sm text-[#a1a1aa] disabled:opacity-100"
              >
                <Soon />
              </Button>
            </div>

            <Button
              type="submit"
              variant="cta"
              fullWidth
              disabled={isSubmitting}
              label={isSubmitting ? "Signing in…" : "Sign in"}
              className="h-[52px] rounded-[10px] text-[17px] font-semibold"
            />
          </form>

          <Button
            label="Sign in with company SSO"
            icon={<ShieldCheck className="size-[18px]" strokeWidth={1.7} aria-hidden />}
            disabled
            fullWidth
            aria-describedby="sign-in-sso-soon"
            className={cn(SSO_BUTTON, "bg-transparent")}
          >
            <Soon />
          </Button>
        </section>

        <footer className="flex flex-wrap justify-between gap-3 text-[13px] text-[#71717a]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="size-3.5" strokeWidth={1.8} aria-hidden />
            Your information is encrypted and secure.
          </span>
          {legalLinks}
        </footer>
      </main>
    </div>
  );
}
