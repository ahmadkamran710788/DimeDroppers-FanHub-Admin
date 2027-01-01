import { cn } from "@/utils/cn";
import { iconPaths, type IconName } from "@/utils/graphics-studio/icons";

interface IconProps {
  name: IconName;
  // Width and height in px; the original's default is 19.
  size?: number;
  className?: string;
}

// One of the studio's own icons (see utils/graphics-studio/icons for why they aren't lucide icons). An inline
// SVG exactly as the original writes it: the paths are fixed strings from our own module.
export default function Icon({ name, size = 19, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      // Tailwind's base makes every svg a middle-aligned block; the original's are inline on the baseline.
      className={cn("inline shrink-0 align-baseline", className)}
      dangerouslySetInnerHTML={{ __html: iconPaths[name] }}
    />
  );
}
