"use client";

import { useEffect, useState, type ReactNode } from "react";
import WizardCard from "@/components/organization/recognition/add-recognition/wizard-card";
import type { Audience } from "@/components/organization/recognition/add-recognition/who-step";
import FanAppCard, { SAMPLE_CARD } from "@/components/organization/recognition/fan-app-card";
import { PLAYER_TEMPLATES, type PlayerTemplate } from "@/components/organization/recognition/player-card";
import { templateKeyOf } from "@/components/organization/recognition/recognition-api";
import ThankYouCard, { AUTOMATIC_TEMPLATES } from "@/components/organization/recognition/thank-you-card";
import apiCall from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { Paged, RecognitionTemplateKey, RecognitionWallTemplate } from "@/utils/types/recognition";

interface TemplateStepProps {
  // Who is recognized (step 1): a donor or a sponsor sees only their thank-you template, players the player ones.
  audience: Audience | "";
  playerTemplate: PlayerTemplate;
  onPlayerTemplate: (t: PlayerTemplate) => void;
}

// The player templates offered: 5 ("Game") and 6 ("Profile").
const SHOWN_PLAYER_TEMPLATES: PlayerTemplate[] = ["Game", "Profile"];

// A template's sample in Figma's dark 312px box, tilted as the design draws it.
function Preview({ children }: { children: ReactNode }) {
  return (
    <span className="h-[312px] w-full rounded-[8px] bg-[#00000066] p-4 flex items-center justify-center overflow-clip">
      <span className="flex -rotate-[1.2deg]">{children}</span>
    </span>
  );
}

// The name and description under a template's sample.
function TemplateText({ name, description, tag }: { name: string; description: string; tag?: string }) {
  return (
    <span className="flex flex-col gap-1 text-left text-white">
      <span className="flex items-center gap-2">
        <span className="text-base font-medium leading-6">{name}</span>
        {tag && <span className="px-2 rounded-full bg-white/10 text-xs font-medium leading-5 text-white/80">{tag}</span>}
      </span>
      <span className="text-sm leading-5 opacity-70">{description}</span>
    </span>
  );
}

const OPTION = "flex-1 min-w-[260px] rounded-[8px] bg-[#ffffff0a] p-4 flex flex-col gap-4";

// Step 2 of Add Recognition (Figma 14.3b): the templates for who is recognized, each shown as a sample the way fans
// see it. Players pick Game or Profile. A donor or a sponsor sees their thank-you template only: Fan Hub posts
// those by itself, so it can't be picked (POST refuses them).
export default function TemplateStep({ audience, playerTemplate, onPlayerTemplate }: TemplateStepProps) {
  const automatic = AUTOMATIC_TEMPLATES.filter((t) => t.audience === audience);
  // The templates the backend offers (GET /recognition-wall-templates?category=PLAYER); until it answers, or if it
  // fails, the panel's own two.
  const [offered, setOffered] = useState<RecognitionTemplateKey[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: Paged<RecognitionWallTemplate>[] }>({
      endpoint: routes.api.recognitionWallTemplates,
      method: "GET",
      data: { category: "PLAYER" },
    }).then((result) => {
      if (!cancelled && result.success) setOffered((result.data?.data?.[0]?.items ?? []).map((t) => t.template));
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const isOffered = (name: PlayerTemplate) => {
    const key = templateKeyOf(name);
    return SHOWN_PLAYER_TEMPLATES.includes(name) && (!offered || (!!key && offered.includes(key)));
  };

  if (automatic.length > 0)
    return (
      <WizardCard title={audience === "Donor" ? "Donor templates" : "Sponsor templates"}>
        <p className="text-base leading-6 opacity-70">
          {audience === "Donor"
            ? "Fan Hub posts this to your wall by itself when a signed-in fan's donation to one of your campaigns is paid. You can delete it from Recognition posts."
            : "Fan Hub posts this to your wall by itself when a sponsor's package goes active. You can delete it from Recognition posts."}
        </p>
        <div className="flex flex-wrap gap-6">
          {automatic.map(({ name, description, sample }) => (
            <div key={name} className={cn(OPTION, "border border-[#ffffff1f]")}>
              <span className="w-full rounded-[8px] bg-[#00000066] p-4 flex items-center justify-center">
                <ThankYouCard recognition={sample} className="w-full max-w-[350px]" />
              </span>
              <TemplateText name={name} description={description} tag="Automatic" />
            </div>
          ))}
        </div>
      </WizardCard>
    );

  return (
    <WizardCard title="Player templates">
      <div className="flex flex-wrap gap-6">
        {PLAYER_TEMPLATES.filter((t) => isOffered(t.name)).map(({ name, description }) => {
          const selected = name === playerTemplate;
          return (
            // The whole template card is the choice: a clickable card, not an action button.
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() => onPlayerTemplate(name)}
              className={cn(OPTION, "cursor-pointer", selected ? "gradient-ring p-[18px]" : "border border-[#ffffff1f] hover:border-white/30")}
            >
              <Preview>
                <FanAppCard template={name === "Profile" ? "Profile" : "Game"} data={SAMPLE_CARD} />
              </Preview>
              <TemplateText name={name} description={description} />
            </button>
          );
        })}
      </div>
    </WizardCard>
  );
}
