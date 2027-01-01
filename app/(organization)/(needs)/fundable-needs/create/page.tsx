import NeedForm from "@/components/organization/fundable-needs/need-form";

interface PageProps {
  searchParams: Promise<{ category?: string | string[]; subcategory?: string | string[] }>;
}

// `?category=&subcategory=` start the form on those (the ones filtered on the list).
export default async function Page({ searchParams }: PageProps) {
  const { category, subcategory } = await searchParams;
  return (
    <NeedForm
      initialCategory={typeof category === "string" ? category : undefined}
      initialSubcategory={typeof subcategory === "string" ? subcategory : undefined}
    />
  );
}
