import Image from "next/image";
import { cn } from "@/utils/cn";
import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  error?: string;
  className?: string;
  // "default": the grey "− 3 +" box. "field": Figma's white 48px stepper (Buy Tickets 10.3 "Per game"): 18px navy
  // icons 12px in from each side and the Semi Bold 16/24 value between them.
  variant?: "default" | "field";
  // "field" only: at the minimum the minus turns into a trash icon that calls this (e.g. remove the ticket). Without
  // it the minus just stays disabled there.
  onRemove?: () => void;
  // Read by screen readers for the trash, e.g. "Remove General admission".
  removeLabel?: string;
}

// "− 3 +" number control. The middle value is also typeable.
export default function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99_999,
  label = "Quantity",
  error,
  className,
  variant = "default",
  onRemove,
  removeLabel = "Remove",
}: QuantityStepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  if (variant === "field") {
    const atMin = value <= min;
    const remove = atMin && !!onRemove;
    const iconButton =
      "size-[18px] shrink-0 flex items-center justify-center rounded-[4px] transition-opacity enabled:hover:opacity-70 disabled:opacity-30 disabled:cursor-not-allowed";
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <div
          className={cn(
            "h-12 px-3 py-1 rounded-[8px] bg-white flex items-center justify-between gap-1",
            error && "ring-1 ring-inset ring-error"
          )}
        >
          <button
            type="button"
            aria-label={remove ? removeLabel : `Decrease ${label}`}
            onClick={() => (remove ? onRemove() : onChange(clamp(value - 1)))}
            disabled={atMin && !onRemove}
            className={iconButton}
          >
            <Image
              src={atMin ? "/icons/icon-trash-navy-18.svg" : "/icons/icon-minus-navy-18.svg"}
              alt=""
              width={18}
              height={18}
              className="size-[18px]"
            />
          </button>
          <input
            type="number"
            inputMode="numeric"
            aria-label={label}
            value={value}
            min={min}
            max={max}
            onChange={(e) => onChange(clamp(Number(e.target.value) || min))}
            className="min-w-0 flex-1 h-6 bg-transparent text-center text-base font-semibold leading-6 text-midnight-navy outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label={`Increase ${label}`}
            onClick={() => onChange(clamp(value + 1))}
            disabled={value >= max}
            className={iconButton}
          >
            <Image src="/icons/icon-plus-navy-18.svg" alt="" width={18} height={18} className="size-[18px]" />
          </button>
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
      </div>
    );
  }
  const btn =
    "size-10 shrink-0 flex items-center justify-center text-midnight-navy hover:bg-midnight-navy/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed";

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div
        className={cn(
          "inline-flex items-center rounded-[8px] border bg-[#F5F6F8] overflow-hidden",
          error ? "border-error" : "border-[rgba(11,28,45,0.12)]"
        )}
      >
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(clamp(value - 1))} disabled={value <= min} className={btn}>
          <Minus className="size-4" strokeWidth={2.5} />
        </button>
        <input
          type="number"
          inputMode="numeric"
          aria-label={label}
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
          className="w-14 h-10 bg-transparent text-center text-base font-semibold text-midnight-navy outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} className={btn}>
          <Plus className="size-4" strokeWidth={2.5} />
        </button>
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
