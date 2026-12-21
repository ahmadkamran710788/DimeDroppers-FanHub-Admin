"use client";

import Image from "next/image";
import { useRef } from "react";
import { cn } from "@/utils/cn";

interface DateFieldProps {
  label: string;
  name: string;
  // ISO date (YYYY-MM-DD) for type "date", "HH:MM" for type "time"; "" when empty.
  value: string;
  onChange: (value: string) => void;
  // "time" makes it the Start / End time field (clock icon, "8:00 PM").
  type?: "date" | "time";
  placeholder?: string;
  min?: string;
  max?: string;
  // Adds an asterisk after the label.
  required?: boolean;
  // Adds a muted "(optional)" after the label, as in Figma's "End time (optional)".
  optional?: boolean;
  error?: string;
  className?: string;
  labelClassName?: string;
  disabled?: boolean;
  // Marks a field the user still has to fill, e.g. Duplicate game's cleared Date: Figma's purple border and a
  // navy 50% placeholder ("Select a date") instead of the grey "Not set".
  attention?: boolean;
  // Icon size: 20 (default) or the redesign's 24 (Edit game → Date & time), text 8px after it either way.
  iconSize?: 20 | 24;
}

// "2027-01-11" → "Sat, Jan 11, 2027" (design format), parsed as a local date.
const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

// "20:00" → "8:00 PM".
const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const ICONS = {
  20: { date: "/icons/icon-calendar-days.svg", time: "/icons/icon-clock.svg" },
  24: { date: "/icons/icon-calendar-days-24.svg", time: "/icons/icon-clock-24.svg" },
};

/**
 * Figma "input-base" date / time field (Edit game → Date & time): white, a 20px (or 24px) calendar or clock icon,
 * then the formatted value ("Sat, Jan 11, 2027" / "8:00 PM") or a grey "Not set". Opens the browser's
 * native picker; the native input stays in the DOM for keyboard/a11y.
 */
export default function DateField({
  label,
  name,
  value,
  onChange,
  type = "date",
  placeholder = "Not set",
  min,
  max,
  required,
  optional,
  error,
  className,
  labelClassName,
  disabled = false,
  attention = false,
  iconSize = 20,
}: DateFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const open = () => {
    const input = inputRef.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  };

  return (
    <div className={cn("min-w-0 flex flex-col gap-2", className)}>
      <label htmlFor={name} className={cn("text-base font-medium leading-6 text-white", labelClassName)}>
        {label}
        {/* In the label's own colour, as in the redesign (e.g. "Organization name *"). */}
        {required && <span> *</span>}
        {optional && <span className="text-[#a8a8b2]"> (optional)</span>}
      </label>
      <div
        onClick={disabled ? undefined : open}
        className={cn(
          // 2px border inside the 48px height; icon 16px from the outer edge, text 8px after it.
          "relative h-12 w-full px-[14px] rounded-[8px] bg-white border-2 border-[#0b1c2d1c] shadow-[inset_0px_1px_0px_0px_#ffffff29] cursor-pointer",
          "flex items-center gap-2 focus-within:border-steel-blue transition-colors",
          attention && "border-[#c78cff]",
          error && "border-error focus-within:border-error",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <Image
          src={ICONS[iconSize][type]}
          alt=""
          width={iconSize}
          height={iconSize}
          className={cn("shrink-0", iconSize === 24 ? "size-6" : "size-5")}
        />
        <span
          className={cn(
            "text-base font-medium leading-6 truncate",
            value ? "text-midnight-navy" : attention ? "text-midnight-navy/50" : "text-[#8a8f99]"
          )}
        >
          {value ? (type === "time" ? formatTime(value) : formatDate(value)) : placeholder}
        </span>
        <input
          ref={inputRef}
          id={name}
          name={name}
          type={type}
          value={value}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 pointer-events-none"
        />
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
