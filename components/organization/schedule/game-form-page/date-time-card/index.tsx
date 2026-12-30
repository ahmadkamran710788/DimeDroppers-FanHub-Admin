"use client";

import DateField from "@/components/common/date-field";
import SectionCard from "@/components/common/section-card";
import Toggle from "@/components/common/toggle";
import type { GameForm } from "@/components/organization/schedule/game-form-page/form";

type DateTimeField = "date" | "startTime" | "endTime";

interface DateTimeCardProps {
  form: GameForm;
  errors: Record<string, string>;
  onChange: (field: DateTimeField, value: string) => void;
  onAllDayChange: (isAllDay: boolean) => void;
  // Duplicate game: the cleared Date is outlined until a new one is picked.
  highlightDate?: boolean;
}

// "Date & time": the All-day toggle in the title row, then Date · Start time · End time (optional). An
// all-day game has no times, so both time fields are switched off.
export default function DateTimeCard({ form, errors, onChange, onAllDayChange, highlightDate }: DateTimeCardProps) {
  return (
    <SectionCard
      title="Date & time"
      relaxed
      action={
        <Toggle
          label="All-day event"
          labelPosition="right"
          labelClassName="leading-6"
          checked={form.isAllDay}
          onChange={onAllDayChange}
        />
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 xl:max-[90rem]:grid-cols-2 gap-6">
        <DateField
          label="Date"
          required
          name="date"
          value={form.date}
          onChange={(value) => onChange("date", value)}
          placeholder="Select a date"
          attention={highlightDate && !form.date}
          error={errors.date}
          iconSize={24}
        />
        <DateField
          type="time"
          label="Start time"
          required={!form.isAllDay}
          name="startTime"
          value={form.startTime}
          onChange={(value) => onChange("startTime", value)}
          placeholder="Select a time"
          disabled={form.isAllDay}
          error={errors.startTime}
          iconSize={24}
        />
        <DateField
          type="time"
          label="End time"
          optional
          name="endTime"
          value={form.endTime}
          onChange={(value) => onChange("endTime", value)}
          disabled={form.isAllDay}
          error={errors.endTime}
          iconSize={24}
        />
      </div>
    </SectionCard>
  );
}
