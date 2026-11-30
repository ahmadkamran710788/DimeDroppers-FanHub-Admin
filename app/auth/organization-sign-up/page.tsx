import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import OrganizationSignUp from "@/components/auth/organization-sign-up";
import { ORG_TYPES } from "@/components/auth/organization-sign-up/data";
import { loadLegalDocs } from "@/components/auth/sign-up-shared/load-legal";
import { routes } from "@/utils/routes";
import type { OrgSignUpType } from "@/utils/types/auth";

export const metadata: Metadata = {
  title: "Dime Fan Hub · Sign up",
};

export default async function OrganizationSignUpPage({ searchParams }: PageProps<"/auth/organization-sign-up">) {
  // The kind of organization is picked on the screen before (?type=SCHOOL); without a known one, pick it first.
  const { type } = await searchParams;
  if (typeof type !== "string" || !ORG_TYPES.includes(type as OrgSignUpType)) redirect(routes.ui.organizationType);
  // The legal documents are loaded per request, never baked in at build time (the loader catches its own
  // failures, so it must not run during prerendering).
  await connection();
  return <OrganizationSignUp legal={await loadLegalDocs()} organizationType={type as OrgSignUpType} />;
}
