import Image from "next/image";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

export type ListView = "cards" | "rows";

const VIEWS: { value: ListView; label: string; icon: string }[] = [
  { value: "cards", label: "Cards view", icon: "/icons/icon-view-cards.svg" },
  { value: "rows", label: "Rows view", icon: "/icons/icon-view-rows.svg" },
];

interface ViewSwitcherProps {
  value: ListView;
  onChange: (view: ListView) => void;
  className?: string;
}

// Figma "View switcher": two 48px square buttons 8px apart with an 18px icon. The picked one has a 12% fill and a
// white border; the other a 6% fill and a 12% white border.
export default function ViewSwitcher({ value, onChange, className }: ViewSwitcherProps) {
  return (
    <div role="group" aria-label="View" className={cn("flex shrink-0 items-center gap-2", className)}>
      {VIEWS.map((view) => {
        const active = view.value === value;
        return (
          <Button
            key={view.value}
            size="icon"
            aria-label={view.label}
            aria-pressed={active}
            icon={<Image src={view.icon} alt="" width={18} height={18} className="size-[18px]" />}
            onClick={() => onChange(view.value)}
            className={cn(
              "size-12 rounded-[10px] border",
              active ? "bg-[#ffffff1f] border-white" : "bg-[#ffffff0f] border-[#ffffff1f] hover:bg-[#ffffff1f]"
            )}
          />
        );
      })}
    </div>
  );
}
