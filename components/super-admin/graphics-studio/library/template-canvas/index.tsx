"use client";

import { useEffect, useRef } from "react";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { Artwork } from "@/utils/graphics-studio/art";
import { imageFor } from "@/utils/graphics-studio/assets";
import { isPO, prepare, sizes } from "@/utils/graphics-studio/library";
import { Partner } from "@/utils/graphics-studio/partner";
import type { Design } from "@/utils/graphics-studio/types";

// A library card's picture: the template drawn on a canvas, once, when the card comes within 420px of the
// window (as the original does, so 384 templates aren't all drawn at the start). It is drawn at twice the
// card's width (at least 450px, never above full size) and does not use the screen's pixel ratio.
export default function TemplateCanvas({ design }: { design: Design }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { photos, getKit } = useGraphicsStudio();

  useEffect(() => {
    const el = ref.current;
    if (!el || !photos) return;
    let gone = false;
    const lazy = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        lazy.disconnect();
        // The active kit goes on a copy, so the library's own template stays as it was made.
        const d = prepare({ ...design }, getKit);
        const [, w, h] = sizes[d.format];
        const r = Math.min(Math.max(el.clientWidth * 2, 450) / w, 1);
        el.width = Math.round(w * r);
        el.height = Math.round(h * r);
        Promise.all([imageFor(d.brand.logo), imageFor(d.sponsor.logo)])
          .then(([logo, sponsor]) => {
            if (gone || !el.isConnected) return;
            // A Partner Offer is drawn as its phone screen; everything else as a poster.
            if (isPO(d)) Partner.draw(el, d, { sheets: photos.sheets, brandSheets: photos.brandSheets, logo, sponsor, drive: photos.drive });
            else Artwork.draw(el, d, { sheets: photos.sheets, brandSheets: photos.brandSheets, logo, sponsor });
          })
          .catch(() => null);
      },
      { rootMargin: "420px" },
    );
    lazy.observe(el);
    return () => {
      gone = true;
      lazy.disconnect();
    };
  }, [design, photos, getKit]);

  return <canvas ref={ref} aria-hidden="true" className="block h-auto w-full align-baseline" />;
}
