"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BrandEditorController } from "@/components/super-admin/graphics-studio/brand-editor/controller";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { Catalog } from "@/utils/graphics-studio/catalog";
import { prepare, slug } from "@/utils/graphics-studio/library";

// One Brands, Sports and Partner Offers editor for the whole studio (the original keeps its state in globals):
// the library uses it too, for the Brand kit dialog, saved designs and "Open project".
const BrandEditorContext = createContext<BrandEditorController | null>(null);

export function BrandEditorProvider({ children }: { children: ReactNode }) {
  const studio = useGraphicsStudio();
  const [ed] = useState(() => new BrandEditorController(studio));
  const opened = useRef(false);

  // The editor's actions always reach the studio's latest state.
  useEffect(() => {
    ed.setHost(studio);
  }, [ed, studio]);

  useEffect(() => ed.listen(), [ed]);

  // A link to a template opens it in the editor: ?template=game-day-varsity (Sports), brand-13-1 or partner-03-0.
  const { ready, linkTemplate: id, getKit, patchLib } = studio;
  useEffect(() => {
    if (!ready || !id || opened.current) return;
    opened.current = true;
    const target = Catalog.all.find(([k, p]) => slug(Catalog.categories[k] + "-" + Catalog.packs[p]) === id);
    if (target) {
      patchLib({ tab: "sports" });
      ed.openLinked(prepare(Catalog.make(...target), getKit), id, "sports");
    } else if (id.startsWith("brand-") || id.startsWith("partner-")) {
      const d = ed.designById(id);
      if (d) ed.openLinked(d, id, id.startsWith("brand-") ? "templates" : "offers");
    }
  }, [ed, ready, id, getKit, patchLib]);

  return <BrandEditorContext.Provider value={ed}>{children}</BrandEditorContext.Provider>;
}

export function useBrandEditor(): BrandEditorController {
  const ed = useContext(BrandEditorContext);
  if (!ed) throw new Error("useBrandEditor must be used inside <BrandEditorProvider>");
  return ed;
}
