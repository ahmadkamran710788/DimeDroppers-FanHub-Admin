"use client";

import { useEffect, useRef, useState } from "react";
import Loader from "@/components/common/loader";
import { cn } from "@/utils/cn";
import { art, isHex, loadBackground, loadBannerFonts, loadLogo, sponsorDesign } from "@/utils/graphics-studio/sponsor-preview";
import type { SponsorChoice, SponsorTemplate, TemplateColors } from "@/utils/types/engagement-templates";

interface BannerPreviewProps {
  template: Pick<SponsorTemplate, "group" | "kind" | "name" | "sport" | "design" | "backgroundUrl" | "backgroundMimeType" | "posterUrl">;
  choice: SponsorChoice;
  // The chosen logo's link (none for no logo).
  logoUrl: string | null;
  className?: string;
}

// The banner as the sponsor edits it, drawn in the browser with their name, logo and colours (16:9). The
// server draws the real one when the design is saved.
export default function BannerPreview({ template, choice, logoUrl, className }: BannerPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pictures, setPictures] = useState<{ key: string; media: HTMLImageElement | null; logo: HTMLImageElement | null } | null>(null);
  const key = [template.backgroundUrl, template.posterUrl, template.design.asset, logoUrl].join(" ");

  // The fonts, the background and the logo, again when the logo or template changes.
  useEffect(() => {
    let gone = false;
    const design = sponsorDesign(template, choice);
    Promise.all([loadBackground(template, design).catch(() => null), loadLogo(logoUrl), loadBannerFonts()]).then(([media, logo]) => {
      if (!gone) setPictures({ key, media, logo });
    });
    return () => {
      gone = true;
    };
    // Only what the pictures come from; a colour or the name redraws below without loading anything.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const ready = pictures?.key === key;
  // The colours last drawn: while a colour is being typed ("#35d0"), the banner keeps the last whole one.
  const drawn = useRef<TemplateColors | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !pictures || !ready) return;
    const last = drawn.current;
    const pick = (k: keyof TemplateColors) => (isHex(choice[k]) || !last ? choice[k] : last[k]);
    const colors = { accent: pick("accent"), ink: pick("ink"), base: pick("base"), button: pick("button") };
    const design = sponsorDesign(template, { ...choice, ...colors });
    drawn.current = { accent: design.accent, ink: design.ink, base: design.base, button: design.button };
    art(canvas, design, pictures.media, pictures.logo);
  }, [template, choice, pictures, ready]);

  return (
    <div className={cn("relative w-full aspect-video overflow-hidden rounded-[12px] bg-[#0b0b0b] border border-[#222]", className)}>
      <canvas ref={ref} width={1440} height={810} aria-label={`${template.name} banner preview`} className="block size-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader size="sm" />
        </div>
      )}
    </div>
  );
}
