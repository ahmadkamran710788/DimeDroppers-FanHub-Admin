import Select from "@/components/common/select";
import WizardCard, { WIZARD_LABEL } from "@/components/organization/recognition/add-recognition/wizard-card";

export const AUDIENCES = ["Donor", "Sponsor", "Coaches", "Players"] as const;
export type Audience = (typeof AUDIENCES)[number];

// The API has no coach template yet (COACH recognitions are refused), so Coaches is listed but can't be picked.
const COMING_SOON: Audience[] = ["Coaches"];

interface WhoStepProps {
  audience: Audience | "";
  onAudience: (a: Audience) => void;
  error?: string;
}

// Step 1 of Add Recognition (Figma 14.3a): who the recognition is for.
export default function WhoStep({ audience, onAudience, error }: WhoStepProps) {
  return (
    <WizardCard title="Who do you want to recognize?" description="Pick who the recognition is for. You'll choose its template next.">
      <Select
        label="Recognize"
        name="audience"
        required
        value={audience}
        onChange={(e) => onAudience(e.target.value as Audience)}
        options={AUDIENCES.map((a) => ({
          label: a,
          value: a,
          ...(COMING_SOON.includes(a) && { disabled: true, hint: "Coming soon" }),
        }))}
        placeholder="Choose who to recognize"
        error={error}
        labelClassName={WIZARD_LABEL}
        listClassName="flex flex-col gap-1"
      />
    </WizardCard>
  );
}
