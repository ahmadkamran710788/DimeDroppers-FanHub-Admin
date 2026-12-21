"use client";

import Image from "next/image";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import type { GameForm } from "@/components/organization/schedule/game-form-page/form";

type LocationField = "location" | "court";

interface LocationCardProps {
  form: GameForm;
  errors: Record<string, string>;
  onChange: (field: LocationField, value: string) => void;
}

// "Location": Venue (with Figma's navy map pin) and the optional Court / Field.
export default function LocationCard({ form, errors, onChange }: LocationCardProps) {
  return (
    <SectionCard title="Location" relaxed>
      <div className="flex flex-col gap-6">
        <Input
          label="Venue"
          required
          name="location"
          value={form.location}
          onChange={(e) => onChange("location", e.target.value)}
          placeholder="Twin Lakes Academy Middle, Jacksonville, FL"
          icon={<Image src="/icons/icon-venue-pin-24.svg" alt="" width={24} height={24} className="size-6" />}
          error={errors.location}
          labelClassName="text-white"
        />
        {/* Not saved yet: the schedule API has no court field (backend to add). It shows in the preview. */}
        <Input
          label="Court / Field"
          optional
          name="court"
          value={form.court}
          onChange={(e) => onChange("court", e.target.value)}
          placeholder="Court 1"
          labelClassName="text-white"
        />
      </div>
    </SectionCard>
  );
}
