"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface TextareaProps {
  // Text, or text with a muted part (e.g. "DESCRIPTION · optional").
  label: ReactNode;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  error?: string;
  className?: string;
  // "onDark" (default): white label on a dark page. "onLight": navy label inside a white dialog.
  variant?: "onDark" | "onLight";
  // Show the character counter on the label row instead of under the field.
  counterInLabel?: boolean;
  // The label counter as a bare "0/250" in white at 60%, Inter 14/20 (Fundraising's description).
  plainCounter?: boolean;
  // "light" (default): white field. "dark": translucent field with white text on dark cards.
  fieldVariant?: "light" | "dark";
  // Adds an asterisk after the label.
  required?: boolean;
  labelClassName?: string;
  // Extra utilities for the <textarea> itself.
  fieldClassName?: string;
  // Hide the character counter (the limit still applies).
  showCounter?: boolean;
  disabled?: boolean;
  // E.g. Enter to send in a chat composer.
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export default function Textarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  maxLength = 250,
  rows = 4,
  error,
  className,
  variant = "onDark",
  counterInLabel = false,
  plainCounter = false,
  fieldVariant = "light",
  required,
  labelClassName,
  fieldClassName,
  showCounter = true,
  disabled,
  onKeyDown,
}: TextareaProps) {
  const onLight = variant === "onLight";
  const counter = plainCounter ? (
    <span className="shrink-0 text-sm leading-5 text-white/60 tabular-nums">{`${value.length}/${maxLength}`}</span>
  ) : (
    <span className={cn("text-sm", onLight ? "text-midnight-navy/50" : "text-[rgba(255,255,255,0.4)]")}>
      {value.length}/{maxLength} Characters
    </span>
  );
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-4">
        <label
          htmlFor={name}
          className={cn("text-base font-medium", onLight ? "text-midnight-navy" : "text-white", labelClassName)}
        >
          {label}
          {/* In the label's own colour, as in the redesign (e.g. "Organization name *"). */}
          {required && <span> *</span>}
        </label>
        {showCounter && counterInLabel && counter}
      </div>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        disabled={disabled}
        className={cn(
          "w-full rounded-[8px] text-base font-medium px-4 py-3 outline-none resize-none",
          "focus:border-steel-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
          fieldVariant === "dark"
            ? "bg-white/[0.06] text-white border border-white/15 placeholder:text-white/40"
            : "bg-white text-midnight-navy border-2 border-[rgba(11,28,45,0.11)] placeholder:text-[rgba(11,28,45,0.4)]",
          fieldClassName,
          error && "border-error focus:border-error"
        )}
      />
      {counterInLabel || !showCounter ? (
        error && <p className="text-sm text-error">{error}</p>
      ) : (
        <div className="flex items-center justify-between">
          {error ? <p className="text-sm text-error">{error}</p> : <span />}
          {counter}
        </div>
      )}
    </div>
  );
}
