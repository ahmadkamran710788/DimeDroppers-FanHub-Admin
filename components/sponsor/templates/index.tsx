"use client";

import { useState } from "react";
import { LayoutGrid, Palette, Radio } from "lucide-react";
import Tabs from "@/components/common/tabs";
import DesignEditor, { type EditorSource } from "@/components/sponsor/templates/design-editor";
import { TEMPLATES_TAB_LABELS, TEMPLATES_TABS, type TemplatesTab } from "@/components/sponsor/templates/data";
import Gallery from "@/components/sponsor/templates/gallery";
import LivePlacements from "@/components/sponsor/templates/live-placements";
import MyDesigns from "@/components/sponsor/templates/my-designs";
import SlotPicker from "@/components/sponsor/templates/slot-picker";
import { routes } from "@/utils/routes";
import type { SponsorDesign } from "@/utils/types/engagement-templates";

const TAB_ICONS: Record<TemplatesTab, React.ReactNode> = {
  gallery: <LayoutGrid className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
  designs: <Palette className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
  live: <Radio className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
};

interface SponsorTemplatesProps {
  initialTab?: TemplatesTab;
}

// Sponsor templates (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §3): the templates Dime Droppers published, the
// sponsor's own versions of them (name, logo, colours) and where those run. A design goes live on the slots of
// packages the sponsor bought, and runs there as the organisation's sponsored challenge.
export default function SponsorTemplates({ initialTab = "gallery" }: SponsorTemplatesProps) {
  const [tab, setTab] = useState<TemplatesTab>(initialTab);
  const [editing, setEditing] = useState<EditorSource | null>(null);
  const [publishing, setPublishing] = useState<SponsorDesign | null>(null);
  // Bumped after a save, a publish or a stop, so the lists load again.
  const [version, setVersion] = useState(0);
  const changed = () => setVersion((n) => n + 1);

  function pickTab(next: TemplatesTab) {
    setTab(next);
    window.history.replaceState(null, "", routes.ui.sponsor.templatesTab(next));
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">Templates</h2>
        <p className="max-w-[760px] text-base leading-[26px] text-[#e5e5e5]">
          Ready-made fan challenges, votes and predictions. Add your logo and colours, then put one live on a slot you bought: fans play it at that
          organisation and see your brand.
        </p>
      </div>

      <Tabs tabs={TEMPLATES_TABS} active={tab} onChange={pickTab} labels={TEMPLATES_TAB_LABELS} icons={TAB_ICONS} />

      {tab === "gallery" && <Gallery onPick={(template) => setEditing({ template })} />}
      {tab === "designs" && <MyDesigns version={version} onEdit={(design) => setEditing({ design })} onPublish={setPublishing} onBrowse={() => pickTab("gallery")} />}
      {tab === "live" && <LivePlacements version={version} onStopped={changed} />}

      {editing && (
        <DesignEditor
          source={editing}
          onClose={() => setEditing(null)}
          onSaved={changed}
          onPublish={(design) => {
            setEditing(null);
            setPublishing(design);
          }}
        />
      )}
      {publishing && (
        <SlotPicker
          design={publishing}
          onClose={() => {
            setPublishing(null);
            if (tab === "gallery") pickTab("designs");
          }}
          onChanged={changed}
        />
      )}
    </div>
  );
}
