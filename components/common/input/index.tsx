"use client";

import { cn } from "@/utils/cn";
import { Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";

interface InputProps {
  label: string;
  // Muted text beside the label (wrapping under it when there's no room), read out as the field's description.
  labelHint?: ReactNode;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Fires when the field loses focus, e.g. to save a value once the user is done typing.
  onBlur?: () => void;
  // E.g. Enter to add what was typed, instead of submitting the form around it.
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  icon?: ReactNode;
  // Fixed text at the field's end, e.g. "%" (not part of the value).
  suffix?: ReactNode;
  error?: string;
  type?: string;
  disabled?: boolean;
  // Adds an asterisk after the label.
  required?: boolean;
  // Adds a muted "(optional)" after the label, as in Figma's "Court / Field (optional)" (same as DateField).
  optional?: boolean;
  className?: string;
  labelClassName?: string;
  // Extra utilities for the <input> itself (e.g. a white fill or right-aligned text).
  inputClassName?: string;
  // "light" (default): light-grey field. "dark": translucent field with white text on dark cards.
  variant?: "light" | "dark";
  // Muted helper line under the field (hidden while an error is shown).
  hint?: string;
  // Colour of the hint and counter under the field, e.g. "text-white/60" for a light field on a dark card
  // (the light variant's default is navy, for light pages).
  hintClassName?: string;
  // Stops typing at this many characters and shows a live "42/60" counter under the field.
  maxLength?: number;
  // Shows that counter at the end of the label row instead, white at 60% (Fundraising's "Campaign name *  0/60").
  counterInLabel?: boolean;
  // Browser autofill hint, e.g. "email" or "new-password".
  autoComplete?: string;
  // Which on-screen keyboard to show, e.g. "numeric" for a digits-only field.
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  // Makes the field a combobox that opens a list of choices (e.g. the opponent search): the list's id, whether it
  // is open, and the id of the highlighted option.
  combobox?: { listId: string; expanded: boolean; activeId?: string };
}

export default function Input({
  label,
  labelHint,
  name,
  value,
  onChange,
  onBlur,
  onKeyDown,
  placeholder,
  icon,
  suffix,
  error,
  type = "text",
  disabled = false,
  required,
  optional,
  className,
  labelClassName,
  inputClassName,
  variant = "light",
  hint,
  hintClassName,
  maxLength,
  counterInLabel = false,
  autoComplete,
  inputMode,
  onFocus,
  combobox,
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const dark = variant === "dark";
  const hintId = `${name}-label-hint`;
  const labelEl = (
    <label htmlFor={name} className={cn("text-base font-medium text-midnight-navy", labelClassName)}>
      {label}
      {/* In the label's own colour, as in the redesign (e.g. "Organization name *"). */}
      {required && <span> *</span>}
      {optional && <span className="text-[#a8a8b2]"> (optional)</span>}
    </label>
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {labelHint ? (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {labelEl}
          <span id={hintId}>{labelHint}</span>
        </div>
      ) : counterInLabel && maxLength !== undefined ? (
        <div className="flex items-center justify-between gap-4">
          {labelEl}
          <span className="shrink-0 text-sm leading-5 text-white/60 tabular-nums">{`${value.length}/${maxLength}`}</span>
        </div>
      ) : (
        labelEl
      )}
      <div className="relative flex items-center">
        {icon && (
          <span
            className={cn(
              "absolute flex items-center justify-center pointer-events-none z-10",
              // Light: Figma's 20px icon 16px from the outer edge (e.g. the venue pin), text 8px after it.
              dark ? "w-6 h-6 left-4 text-white/80" : "size-5 left-4 text-midnight-navy"
            )}
          >
            {icon}
          </span>
        )}
        <input
          // Browser form-fillers / password managers inject attributes (e.g. __gcruniqueid) onto
          // inputs before React hydrates, which React would otherwise flag as a hydration mismatch.
          // This input is fully controlled, so suppressing that attribute-only warning is safe.
          suppressHydrationWarning
          id={name}
          name={name}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-describedby={labelHint ? hintId : undefined}
          role={combobox ? "combobox" : undefined}
          aria-autocomplete={combobox ? "list" : undefined}
          aria-expanded={combobox ? combobox.expanded : undefined}
          aria-controls={combobox?.expanded ? combobox.listId : undefined}
          aria-activedescendant={combobox?.expanded ? combobox.activeId : undefined}
          className={cn(
            "w-full h-12 rounded-[8px] text-base font-medium px-4 py-3 border outline-none",
            "focus:border-steel-blue transition-colors disabled:opacity-50",
            dark
              ? "h-[52px] bg-black/30 text-white border-white/25 placeholder:text-white/50"
              : // Redesign "input-base": white, a 2px border inside the 48px height, the text 16px from the edge.
                "border-2 bg-white px-[14px] py-0 leading-6 text-midnight-navy border-[#0b1c2d1c] shadow-[inset_0px_1px_0px_0px_#ffffff29] placeholder:text-[rgba(11,28,45,0.4)]",
            icon && (dark ? "pl-16" : "pl-[42px]"),
            isPassword && "pr-11",
            inputClassName,
            // After inputClassName so a caller's px-* can't cover the suffix.
            suffix && "pr-10",
            error && "border-error focus:border-error"
          )}
        />
        {suffix && (
          <span
            className={cn(
              "absolute right-4 pointer-events-none text-base",
              dark ? "text-white/60" : "text-midnight-navy/60"
            )}
          >
            {suffix}
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className={cn(
              "absolute right-3 w-6 h-6 flex items-center justify-center transition-colors disabled:opacity-50",
              dark ? "text-white/60 hover:text-white" : "text-midnight-navy/60 hover:text-midnight-navy"
            )}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {(error || hint || (maxLength !== undefined && !counterInLabel)) && (
        <div className="flex items-start justify-between gap-3">
          {error ? (
            <p className="text-sm text-error">{error}</p>
          ) : (
            hint && (
              <p className={cn("text-sm", dark ? "text-white/70" : "text-midnight-navy/60", hintClassName)}>{hint}</p>
            )
          )}
          {maxLength !== undefined && !counterInLabel && (
            <span
              className={cn(
                "ml-auto shrink-0 text-sm tabular-nums",
                dark ? "text-white/70" : "text-midnight-navy/60",
                hintClassName
              )}
            >
              {`${value.length}/${maxLength}`}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
