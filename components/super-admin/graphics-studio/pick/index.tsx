import Icon from "@/components/super-admin/graphics-studio/icon";
import { cn } from "@/utils/cn";
import type { IconName } from "@/utils/graphics-studio/icons";

// The studio's dropdown, as the developer built it: a styled box showing the chosen value, with an invisible
// native <select> over it, so a click opens the browser's own list. (The project's common Select opens a
// custom navy panel instead; the studio keeps the original's list for now, by the user's decision.)

// ".btn,.pick,.pill" and ".pick".
const PICK =
  "relative inline-flex min-h-[38px] items-center justify-center gap-[9px] whitespace-nowrap rounded-[9px] border border-solid border-[#d9dee7] bg-white px-[12px] py-0 text-[.875rem] leading-[1.2] font-[550] [box-shadow:0_1px_2px_#17253905] focus-within:[outline:3px_solid_#aabfff] focus-within:outline-offset-[2px]";
const HOVER = "[&:hover]:border-[#a9bbe3] [&:hover]:bg-[#f6f9ff] [&:hover]:text-[#1744cf]";
// ".pick.changed": a filter that is on. It keeps these colours under the pointer too.
const CHANGED = "border-[#b6c6fc] bg-[#f3f6ff] text-[#234ed6]";

interface PickProps {
  id: string;
  // value → label, in the order the list shows them.
  values: Record<string, string>;
  value: string | number;
  ariaLabel: string;
  icon?: IconName;
  // Styled as a filter that is on.
  changed?: boolean;
  // Replaces the `changed` colours (the category row's dark pill).
  changedClassName?: string;
  className?: string;
  iconClassName?: string;
  chevronClassName?: string;
  onChange: (value: string) => void;
  // The Brands editor's dropdowns are not tied to React state: the editor hears their change on the page (by
  // the select's id) and makes its panel anew, as the original does.
  uncontrolled?: boolean;
}

export default function Pick({ id, values, value, ariaLabel, icon, changed, changedClassName, className, iconClassName, chevronClassName, onChange, uncontrolled }: PickProps) {
  const entries = Object.entries(values);
  const selected = values[String(value)] || entries[0][1];
  return (
    <div className={cn(PICK, changed ? changedClassName || CHANGED : HOVER, className)}>
      {icon && <Icon name={icon} size={17} className={cn("text-[#576172]", iconClassName)} />}
      <span className="overflow-hidden text-ellipsis">{selected}</span>
      <Icon name="chevron" size={15} className={cn("ml-[5px] gs-max-680:ml-0", chevronClassName)} />
      {/* An uncontrolled list is made anew when its value is changed from outside (undo), so it shows that value. */}
      <select key={uncontrolled ? String(value) : undefined} aria-label={ariaLabel} id={id} {...(uncontrolled ? { defaultValue: String(value) } : { value: String(value), onChange: (e) => onChange(e.target.value) })} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0 focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px]">
        {entries.map(([k, v]) => (
          <option key={k} value={k} className="bg-white text-[#141923]">
            {v}
          </option>
        ))}
      </select>
    </div>
  );
}
