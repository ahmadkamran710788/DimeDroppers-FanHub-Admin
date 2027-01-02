import type { Metadata } from "next";
import SponsorTemplates from "@/components/sponsor/templates";
import { TEMPLATES_TABS, type TemplatesTab } from "@/components/sponsor/templates/data";

export const metadata: Metadata = {
  title: "Dime Sponsors · Templates",
};

const isTab = (value: unknown): value is TemplatesTab => TEMPLATES_TABS.some((tab) => tab === value);

// ?tab=gallery|designs|live opens that tab.
export default async function SponsorTemplatesPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { tab } = await searchParams;
  return <SponsorTemplates initialTab={isTab(tab) ? tab : undefined} />;
}
