"use client";

import Image from "next/image";
import FileUpload from "@/components/common/file-upload";
import OptionCards from "@/components/common/option-cards";
import SectionCard from "@/components/common/section-card";
import Textarea from "@/components/common/textarea";
import { cn } from "@/utils/cn";
import CardNote from "@/components/organization/fundraising/create-campaign/card-note";
import type { UpdateField, WizardForm } from "@/components/organization/fundraising/create-campaign/data";
import { DESCRIPTION_MAX, type PhotoSource } from "@/components/organization/fundraising/create-campaign/schema";

interface StepStoryProps {
  form: WizardForm;
  errors: Record<string, string>;
  update: UpdateField<WizardForm>;
  // The picked team's profile photo; null when it has none.
  teamPhotoUrl: string | null;
}

const SOURCES: { value: PhotoSource; label: string; description: string }[] = [
  { value: "TEAM", label: "Use Team Profile Photo", description: "Taken from the team page." },
  { value: "UPLOAD", label: "Upload New Photo", description: "JPG or PNG." },
];

// Figma 15.4c: the photo across the card, 440px tall at 1440 (688×440, kept in proportion on smaller screens).
function Photo({ src }: { src: string }) {
  return (
    <div className="relative w-full aspect-[688/440] lg:aspect-auto lg:h-[440px] rounded-[8px] overflow-hidden">
      {/* A team photo comes from an external host (or is a local preview) the image optimizer isn't set up for. */}
      <Image src={src} alt="Team photo" fill unoptimized sizes="688px" className="object-cover" />
    </div>
  );
}

// Figma 15.4c "Tell your story": the story fans read first, then the team's profile photo or a new one.
export default function StepStory({ form, errors, update, teamPhotoUrl }: StepStoryProps) {
  return (
    <>
      <SectionCard title="Story" relaxed>
        <Textarea
          label="Your story"
          required
          name="description"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Help us get to our away games: bus, hotel and meals for the season."
          maxLength={DESCRIPTION_MAX}
          counterInLabel
          plainCounter
          labelClassName="leading-6"
          fieldClassName="h-[120px]"
          error={errors.description}
        />
      </SectionCard>
      <SectionCard title="Team photo" relaxed>
        <CardNote>Fans see it at the top of the campaign page.</CardNote>
        <OptionCards options={SOURCES} value={form.photoSource} onChange={(v) => update("photoSource", v)} ariaLabel="Team photo" />
        {form.photoSource === "TEAM" &&
          (teamPhotoUrl ? (
            <Photo src={teamPhotoUrl} />
          ) : (
            <p className="text-sm leading-5 text-white/60">
              {form.teamId || form.fanHubTeamId ? "This team has no profile photo yet." : "Pick a team first to see its profile photo."}
            </p>
          ))}
        {/* Kept mounted (only hidden) while the team photo is picked, so the chosen file and its preview stay. Shown
            here only: there is no upload for campaign photos yet, so nothing is sent. */}
        <div className={cn("flex flex-col gap-6", form.photoSource !== "UPLOAD" && "hidden")}>
          <div className="flex flex-col gap-2">
            <FileUpload
              accept="image/png,image/jpeg"
              helperText="JPG or PNG"
              relaxed
              onFile={(file, url) => {
                update("photoName", file.name);
                update("photoUrl", url);
              }}
              onClear={() => {
                update("photoName", "");
                update("photoUrl", null);
              }}
            />
            {errors.photoName && <p className="text-sm text-error">{errors.photoName}</p>}
          </div>
          {form.photoUrl && <Photo src={form.photoUrl} />}
        </div>
      </SectionCard>
    </>
  );
}
