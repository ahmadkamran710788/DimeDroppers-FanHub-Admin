"use client";

import FileUpload from "@/components/common/file-upload";
import SectionCard from "@/components/common/section-card";

interface OpponentLogoCardProps {
  // The game's saved logo, shown with a delete icon until it's removed.
  existingUrl?: string | null;
  onFile: (file: File, url: string | null) => void;
  onClear: () => void;
}

// "Opponent logo": the dropzone, or the picked / saved logo with its name and a delete icon. The API takes
// PNG, JPG, WEBP or SVG up to 25 MB.
export default function OpponentLogoCard({ existingUrl, onFile, onClear }: OpponentLogoCardProps) {
  return (
    <SectionCard title="Opponent logo" relaxed>
      <FileUpload
        helperText="PNG or JPG · up to 25 MB · square works best"
        relaxed
        prompt="Drag & Drop the opponent logo here."
        accept=".png,.jpg,.jpeg,.webp,.svg"
        existingUrl={existingUrl ?? undefined}
        onFile={onFile}
        onClear={onClear}
        // Figma: as wide as its label, 24px each side (138px).
        chooseButtonClassName="w-auto px-6"
      />
    </SectionCard>
  );
}
