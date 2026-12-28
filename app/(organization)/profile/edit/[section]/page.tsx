import { notFound } from "next/navigation";
import EditSectionPage from "@/components/organization/profile/edit-section-page";
import { sectionBySlug } from "@/components/organization/profile/sections";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const key = sectionBySlug(section);
  if (!key) notFound();
  return <EditSectionPage section={key} />;
}
