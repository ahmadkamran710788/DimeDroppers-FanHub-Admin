import { DollarSign, Eye, Lock } from "lucide-react";
import DateField from "@/components/common/date-field";
import Input from "@/components/common/input";
import { FIELD, HINT, LABEL, amountInput } from "@/components/organization/fundable-needs/field-styles";
import { cn } from "@/utils/cn";
import { formatShortDate } from "@/utils/helper";
import type { NeedField } from "@/utils/types/needs";

// The guide's two blocks: what describes the need to sponsors, and what only the organisation sees.
const BLOCKS = [
  { group: "MATCH", title: "About this need (shown to sponsors)", icon: Eye },
  { group: "FULFILL", title: "Buying and delivery (private)", icon: Lock },
] as const;

// Label, box and error each sit on a row shared with the field beside it, so the boxes stay level when a label
// wraps or only one of the two has an error.
const CELL = "min-w-0 grid grid-rows-subgrid row-span-3 gap-2 [&>label]:self-end";

// The field's example as its placeholder: "e.g. Navy, white". A date reads as the picked one will ("Jul 20, 2027"),
// and an amount drops its "$", which the field already shows.
const example = ({ hint, type }: NeedField): string | undefined => {
  if (!hint) return undefined;
  if (type === "DATE" && /^\d{4}-\d{2}-\d{2}$/.test(hint)) return `e.g. ${formatShortDate(hint)}`;
  return `e.g. ${type === "MONEY" ? hint.replace(/^\$\s*/, "") : hint}`;
};

interface NeedDetailFieldsProps {
  // The chosen subcategory's fields, in display order.
  fields: NeedField[];
  // What's typed, by field key.
  values: Record<string, string>;
  // The form's errors; a field's is under "details.<key>".
  errors: Record<string, string>;
  onChange: (key: string, value: string) => void;
  disabled?: boolean;
}

// The subcategory's own fields (FANHUB_FUNDABLE_NEEDS_SUBCATEGORIES_FRONTEND.md §7), all optional.
export default function NeedDetailFields({ fields, values, errors, onChange, disabled }: NeedDetailFieldsProps) {
  if (fields.length === 0) return null;
  return (
    <>
      {BLOCKS.map(({ group, title, icon: Icon }) => {
        const own = fields.filter((f) => f.group === group);
        if (own.length === 0) return null;
        return (
          <fieldset key={group} className="min-w-0 rounded-[8px] border border-white/15 bg-white/5 p-4 sm:p-5">
            <legend className="sr-only">{title}</legend>
            <div className="flex items-center gap-2 text-base font-semibold text-white" aria-hidden="true">
              <Icon className="size-4 text-[#638BFE]" strokeWidth={2} />
              {title}
            </div>
            <div className="mt-4 -mb-2 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {own.map((f) => {
                const name = `details.${f.key}`;
                const value = values[f.key] ?? "";
                // A finished need is read-only, so its empty fields give no example.
                const placeholder = disabled ? undefined : example(f);
                if (f.type === "DATE") {
                  return (
                    <DateField
                      key={f.key}
                      label={f.label}
                      name={name}
                      value={value}
                      onChange={(v) => onChange(f.key, v)}
                      placeholder={placeholder ?? "Choose a date"}
                      disabled={disabled}
                      error={errors[name]}
                      className={CELL}
                      labelClassName={LABEL}
                    />
                  );
                }
                return (
                  <Input
                    key={f.key}
                    label={f.label}
                    name={name}
                    value={value}
                    onChange={(e) => {
                      const typed = e.target.value;
                      const next =
                        f.type === "NUMBER" ? typed.replace(/\D/g, "") : f.type === "MONEY" ? amountInput(typed) : typed;
                      if (next !== null) onChange(f.key, next);
                    }}
                    placeholder={placeholder}
                    icon={f.type === "MONEY" ? <DollarSign className="h-5 w-5" /> : undefined}
                    inputMode={f.type === "NUMBER" ? "numeric" : f.type === "MONEY" ? "decimal" : undefined}
                    autoComplete="off"
                    disabled={disabled}
                    error={errors[name]}
                    className={CELL}
                    labelClassName={LABEL}
                    inputClassName={cn(FIELD, "text-ellipsis")}
                  />
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <p className={HINT}>
        These details are optional. Give totals only: no names, jersey numbers, individual sizes or medical details.
      </p>
    </>
  );
}
