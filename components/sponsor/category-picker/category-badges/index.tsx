import RemovableChips from "@/components/common/removable-chips";

interface CategoryBadgesProps {
  // The categories to show, with their labels, in the order picked.
  categories: { value: string; label: string }[];
  // Set: each badge gets an × that removes it. Unset: the badges only show the categories.
  onRemove?: (value: string) => void;
  className?: string;
}

// A sponsor's categories as badges: under the category dropdown (removable), and on the sign-up review and the
// profile (read-only).
export default function CategoryBadges({ categories, onRemove, className }: CategoryBadgesProps) {
  return <RemovableChips items={categories} onRemove={onRemove} ariaLabel="Sponsor categories" className={className} />;
}
