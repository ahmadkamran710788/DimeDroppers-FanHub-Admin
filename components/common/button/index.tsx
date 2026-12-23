"use client";

import { cn } from "@/utils/cn";
import { type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";

// "text" is a bare label (and icon) with no background, for small inline actions.
// "glass" is Figma's translucent "Secondary Button" (Filters, a popover's Cancel, the dropzone's Choose File).
// "link" is a white icon + label action with no box (Import schedule's "Download CSV Template", "Preview Data").
type ButtonVariant = "cta" | "primary" | "ghost" | "glass" | "secondary" | "danger" | "outline" | "text" | "link";

// "md" is the standard 48px button; "compact" a 40px one (the redesign's "Secondary small", e.g. a card's Edit);
// "sm" a compact pill for toolbars and panels; "icon" a round icon-only button (40px; className can resize it).
type ButtonSize = "md" | "compact" | "sm" | "icon";

// A button shows a label; an icon-only one must still be named for screen readers.
type ButtonContent = { label: string } | { label?: undefined; icon: ReactNode; "aria-label": string };

// Native attributes (aria-*, title, …) pass through to the <button>.
type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "disabled" | "onClick" | "type"> &
  ButtonContent & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    onClick?: () => void;
    icon?: ReactNode;
    // Which side of the label the icon renders on.
    iconPosition?: "start" | "end";
    // The icon keeps its own size instead of the 20px slot (Figma's 16/18px icons, e.g. the Fan Wall's Accept).
    iconFit?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    fullWidth?: boolean;
    className?: string;
    // Extra content after the label, e.g. an unread badge.
    children?: ReactNode;
    // E.g. to anchor a popover under the button.
    ref?: Ref<HTMLButtonElement>;
  };

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "inline-flex items-center justify-center gap-2 rounded-[8px] h-12 px-6 text-base font-medium transition-opacity",
  compact: "inline-flex items-center justify-center gap-2 rounded-[8px] h-10 px-4 text-[15px] font-medium transition-opacity",
  sm: "inline-flex items-center justify-center gap-2 rounded-full h-8 px-3 text-xs font-medium transition-colors",
  icon: "inline-flex items-center justify-center shrink-0 rounded-full size-10 transition-colors",
};

export default function Button({
  variant = "ghost",
  size = "md",
  label,
  onClick,
  icon,
  iconPosition = "start",
  iconFit = false,
  disabled = false,
  type = "button",
  fullWidth = false,
  className,
  children,
  ref,
  ...rest
}: ButtonProps) {
  // Icon-only buttons let the icon keep its own size; otherwise a 20px slot that grows for a bigger icon
  // (the Filters button's 24px one) so the label still starts after it.
  const iconWrapper =
    size === "icon" || iconFit ? "flex items-center justify-center" : "min-w-5 min-h-5 flex items-center justify-center";
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      // Stretched to the button (--gradient-cta-button in globals.css), as Figma draws it at every width.
      style={variant === "cta" ? { backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" } : undefined}
      className={cn(
        SIZE_CLASSES[size],
        // `isolate`, not a backdrop blur: the button only ever sits over a flat card or the already-blurred page
        // background, where a blur can't be seen, and dozens of blurred buttons made scrolling stutter. It keeps
        // the stacking context the blur gave (e.g. for a badge in `children`).
        "isolate disabled:opacity-50 disabled:cursor-not-allowed",
        // The redesign's Secondary (ghost) is as wide as its label, like the Figma component.
        variant !== "cta" && size !== "icon" && (size === "md" && variant !== "ghost" && variant !== "glass" ? "w-auto min-w-[120px]" : "w-auto"),
        fullWidth && "w-full",
        variant === "primary" && "bg-steel-blue text-white",
        // Redesign "Button / Secondary" (and "Secondary small" at size="compact"): the secondary button on dark
        // surfaces. The 1px border sits inside the 48/40px height, with the label 24/16px plus the border from each side.
        // Pills and icon buttons (sm / icon) keep their own ghost look until they're redesigned.
        variant === "ghost" &&
          (size === "md" || size === "compact"
            ? "bg-[#ffffff14] border border-[#ffffff24] text-white rounded-[10px] font-semibold leading-[normal]"
            : "bg-[rgba(235,235,235,0.25)] text-white"),
        // Figma "Secondary Button": 25% light glass, 12px side padding, Inter Medium 16/24 at every size
        // (the 32px one, the dropzone's Choose File, adds the inset top highlight).
        variant === "glass" &&
          cn(
            "bg-[rgba(235,235,235,0.25)] text-white rounded-[8px] px-3 text-base font-medium leading-6 hover:bg-[rgba(235,235,235,0.32)]",
            size === "sm" && "shadow-[inset_0px_1px_0px_0px_#ffffff29]"
          ),
        variant === "secondary" && "bg-white text-midnight-navy border border-midnight-navy/20 hover:bg-gray-50",
        variant === "danger" && "bg-error text-white",
        variant === "outline" && "bg-transparent text-white border border-[#638BFE]/80 hover:bg-white/5",
        variant === "text" && "h-auto px-0 bg-transparent text-white/70 hover:text-white",
        variant === "link" && "h-auto px-0 bg-transparent text-white text-base font-semibold leading-6 hover:opacity-80",
        className
      )}
    >
      {icon && iconPosition === "start" && <span className={iconWrapper}>{icon}</span>}
      {label}
      {icon && iconPosition === "end" && <span className={iconWrapper}>{icon}</span>}
      {children}
    </button>
  );
}
