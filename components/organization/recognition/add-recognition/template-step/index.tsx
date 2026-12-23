"use client";

import { useEffect, useState, type ReactNode } from "react";
import SectionHeading from "@/components/organization/recognition/add-recognition/section-heading";
import Selectable from "@/components/organization/recognition/add-recognition/selectable";
import PlayerCard, { PLAYER_TEMPLATES, SAMPLE_PLAYER, type PlayerTemplate } from "@/components/organization/recognition/player-card";
import { templateKeyOf } from "@/components/organization/recognition/recognition-api";
import type { Audience } from "@/components/organization/recognition/add-recognition/who-step";
import ThankYouCard, { AUTOMATIC_TEMPLATES } from "@/components/organization/recognition/thank-you-card";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { Paged, RecognitionTemplateKey, RecognitionWallTemplate } from "@/utils/types/recognition";

interface TemplateStepProps {
  // Who is recognized (step 1): a donor or a sponsor sees only their thank-you template, anyone else the player ones.
  audience: Audience | "";
  playerTemplate: PlayerTemplate;
  onPlayerTemplate: (t: PlayerTemplate) => void;
}

// The player templates offered: 5 ("Game") and 6 ("Profile").
const SHOWN_PLAYER_TEMPLATES: PlayerTemplate[] = ["Game", "Profile"];

const GRID ="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4";

// A template choice: its sample card with the template's name and description under it.
function TemplateTile({
  selected,
  onSelect,
  name,
  description,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Selectable selected={selected} onSelect={onSelect} className="p-1 flex flex-col gap-3">
      {children}
      <span className="px-2 pb-2 flex flex-col gap-0.5 text-white">
        <span className="text-base font-semibold">{name}</span>
        <span className="text-sm text-white/70">{description}</span>
      </span>
    </Selectable>
  );
}

// A template the backend fills in by itself (donor and sponsor thank-yous): shown like the others, with an
// "Automatic" tag beside its name (off the card, so it never covers the card's top right), but it can't be
// picked (POST refuses those templates).
function AutomaticTile({ name, description, children }: { name: string; description: string; children: ReactNode }) {
  return (
    <div className="rounded-[16px] border-2 border-transparent p-1 flex flex-col gap-3">
      {children}
      <span className="px-2 pb-2 flex flex-col gap-0.5 text-white">
        <span className="flex items-center gap-2">
          <span className="text-base font-semibold">{name}</span>
          <span className="h-6 px-2 rounded-full bg-white/10 text-[11px] font-semibold uppercase tracking-wide text-white/80 flex items-center">
            Automatic
          </span>
        </span>
        <span className="text-sm text-white/70">{description}</span>
      </span>
    </div>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h4 className="text-base font-semibold text-white">{title}</h4>
        {note && <p className="text-sm text-white/60">{note}</p>}
      </div>
      <div className={GRID}>{children}</div>
    </div>
  );
}

// Step 2 of Add Recognition: the templates for who is recognized, each shown as a sample the way fans see it.
// A donor or a sponsor gets their thank-you template only (Fan Hub posts those by itself, so it can't be
// picked); players and coaches pick one of the player templates (5 and 6).
export default function TemplateStep({ audience, playerTemplate, onPlayerTemplate }: TemplateStepProps) {
  const automatic = AUTOMATIC_TEMPLATES.filter((t) => t.audience === audience);
  // The templates the backend offers (GET /recognition-wall-templates?category=PLAYER); until it answers,
  // or if it fails, the panel's own two.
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

  return (
    <section className="flex flex-col gap-6 min-w-0">
      <SectionHeading
        step={2}
        title="Choose a Template"
        description={
          automatic.length > 0
            ? "This is the card fans see. It's filled in for you, so there's nothing to write."
            : "Pick the look of your recognition. You'll write the details next."
        }
      />

      {automatic.length > 0 ? (
        <Group
          title={audience === "Donor" ? "Donor Templates" : "Sponsor Templates"}
          note={
            audience === "Donor"
              ? "Fan Hub posts this to your wall by itself when a signed-in fan's donation to one of your campaigns is paid. You can delete it from Recognition Posts."
              : "Fan Hub posts this to your wall by itself when a sponsor's package goes active. You can delete it from Recognition Posts."
          }
        >
          {automatic.map(({ name, description, sample }) => (
            <AutomaticTile key={name} name={name} description={description}>
              <ThankYouCard recognition={sample} />
            </AutomaticTile>
          ))}
        </Group>
      ) : (
        <Group title="Player Templates">
          {PLAYER_TEMPLATES.filter((t) => isOffered(t.name)).map(({ name, description }) => (
            <TemplateTile
              key={name}
              name={name}
              description={description}
              selected={name === playerTemplate}
              onSelect={() => onPlayerTemplate(name)}
            >
              <PlayerCard template={name} data={SAMPLE_PLAYER} />
            </TemplateTile>
          ))}
        </Group>
      )}
    </section>
  );
}
