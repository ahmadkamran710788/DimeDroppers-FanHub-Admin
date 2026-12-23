import { cn } from "@/utils/cn";

interface MaskIconProps {
  // Path of the SVG file, e.g. "/icons/sports/basketball-tab.svg".
  src: string;
  // Size (and any spacing) of the icon, e.g. "size-6".
  className?: string;
}

// An SVG file drawn in the current text colour: the file is the mask over a `bg-current` box, so its shape takes
// the colour of the text around it (a tab's grey when closed and white when open, a nav item's states), whatever
// colour the file was exported in. Only the file's opacity counts, so a path at 66% draws at 66% of the colour.
export default function MaskIcon({ src, className }: MaskIconProps) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 bg-current", className)}
      style={{ maskImage: `url(${src})`, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
    />
  );
}
