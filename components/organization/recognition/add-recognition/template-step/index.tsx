"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import WizardCard from "@/components/organization/recognition/add-recognition/wizard-card";
import type { Audience } from "@/components/organization/recognition/add-recognition/who-step";
import FanAppCard, { FAN_APP_SCALE, SAMPLE_CARD } from "@/components/organization/recognition/fan-app-card";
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

// Figma's preview box at 1440 (1314:10369): 300×312 with the 265px card in it.
const BOX_WIDTH = 300;
const BOX_HEIGHT = 312;

// A template's sample in Figma's dark box, upright and centred. The box keeps Figma's proportions as the card gets
// wider or narrower than at 1440, and the card grows or shrinks with it, so the space around it stays as designed.
// `fit`: the box is as tall as its card (the shorter thank-you cards), with the same padding around it.
function Preview({ children, fit = false }: { children: (scale: number) => ReactNode; fit?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / BOX_WIDTH));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <span ref={ref} className="w-full block">
      <span
        className="w-full rounded-[8px] bg-[#00000066] flex items-center justify-center overflow-clip"
        // The 16px padding scales with the box too, so the card sits in it exactly as at 1440.
        style={{ height: fit ? undefined : BOX_HEIGHT * scale, padding: 16 * scale }}
      >
        {children(scale)}
      </span>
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

// A clickable card is a <button>, which centres text by default; Figma's cards are left-aligned.
const OPTION = "flex-1 min-w-[min(260px,100%)] rounded-[8px] bg-[#ffffff0a] p-4 flex flex-col gap-4 text-left";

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
            // Half the card's width, like one of the two player templates, with the same scaled preview box.
            <div key={name} className={cn(OPTION, "border border-[#ffffff1f] sm:max-w-[calc(50%-12px)]")}>
              <Preview fit>
                {(scale) => (
                  <span className="shrink-0" style={{ zoom: FAN_APP_SCALE * scale }}>
                    <ThankYouCard recognition={sample} className="w-[350px]" />
                  </span>
                )}
              </Preview>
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
                {(scale) => <FanAppCard template={name === "Profile" ? "Profile" : "Game"} data={SAMPLE_CARD} fill scale={scale} />}
              </Preview>
              <TemplateText name={name} description={description} />
            </button>
          );
        })}
      </div>
    </WizardCard>
  );
}
