"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/components/common/button";
import ColorPicker from "@/components/common/color-picker";
import Input from "@/components/common/input";
import Modal from "@/components/common/modal";
import ModalActions from "@/components/common/modal-actions";
import Select from "@/components/common/select";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { EYEBROW, FIELD, HINT, OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/components/sponsor/styles";
import { createDesign, problemOf, updateDesign } from "@/components/sponsor/templates/api";
import BannerPreview from "@/components/sponsor/templates/banner-preview";
import { sponsorDesignSchema } from "@/components/sponsor/templates/schema";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import type { SponsorChoice, SponsorDesign, SponsorTemplate } from "@/utils/types/engagement-templates";
import type { BrandAssetList } from "@/utils/types/sponsor-brand-assets";

// What the editor opens on: a template from the gallery (a new design) or a design the sponsor saved.
export type EditorSource = { template: SponsorTemplate; design?: undefined } | { design: SponsorDesign; template?: undefined };

// The logo picker's value for "no logo" (a Select value is a string; the backend's is null).
const NO_LOGO = "none";

const COLORS = [
  ["accent", "Accent"],
  ["ink", "Text"],
  ["base", "Background"],
  ["button", "Button"],
] as const;

interface DesignEditorProps {
  source: EditorSource;
  onClose: () => void;
  // After every save: the design as the backend answered it.
  onSaved: (design: SponsorDesign) => void;
  // "Choose slots" after saving.
  onPublish: (design: SponsorDesign) => void;
}

// A sponsor's own version of a template: only their name, logo and four colours change (the backend refuses
// anything else). The banner follows as they pick; on save the server draws the real one (1–2 s), which is
// exactly what fans get, and the design can then go live on bought slots.
export default function DesignEditor({ source, onClose, onSaved, onPublish }: DesignEditorProps) {
  const template = source.design ? source.design.template : source.template;
  const start: SponsorChoice = source.design
    ? { sponsorName: source.design.sponsorName, logoAssetId: source.design.logoAssetId, accent: source.design.accent, ink: source.design.ink, base: source.design.base, button: source.design.button }
    : { sponsorName: source.template.defaults.sponsorName, logoAssetId: source.template.defaults.logoAssetId, accent: source.template.defaults.accent, ink: source.template.defaults.ink, base: source.template.defaults.base, button: source.template.defaults.button };
  const [choice, setChoice] = useState<SponsorChoice>(start);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  // The design once saved (from the start when editing one), and whether the form changed since.
  const [saved, setSaved] = useState<SponsorDesign | null>(source.design ?? null);
  const [changed, setChanged] = useState(!source.design);
  const [logos, setLogos] = useState<BrandAssetList | null>(null);

  // The sponsor's logos to pick from (Brand Assets and the profile logo).
  useEffect(() => {
    let gone = false;
    sponsorRequest<BrandAssetList>("GET", routes.api.sponsorBrandAssets).then((r) => {
      if (!gone && r.view) setLogos(r.view);
    });
    return () => {
      gone = true;
    };
  }, []);

  const logoOptions = useMemo(() => {
    const options = [{ value: NO_LOGO, label: "No logo (name only)" }];
    const profile = logos?.profileLogoUrl || (start.logoAssetId === "profile" ? "yes" : "");
    if (profile) options.unshift({ value: "profile", label: "Profile logo" });
    for (const a of logos?.items ?? []) options.splice(options.length - 1, 0, { value: a.id, label: `${a.variantLabel} · ${a.name}` });
    // A saved design's logo that the list doesn't have (yet): keep it pickable.
    if (start.logoAssetId && !options.some((o) => o.value === start.logoAssetId)) options.unshift({ value: start.logoAssetId, label: "Current logo" });
    return options;
  }, [logos, start.logoAssetId]);

  // The chosen logo's link, for the preview: from the list, else the one the backend gave with the design.
  const logoUrl = useMemo(() => {
    const id = choice.logoAssetId;
    if (!id) return null;
    const given = source.design ? (id === source.design.logoAssetId ? source.design.logoUrl : null) : id === source.template.defaults.logoAssetId ? source.template.defaults.logoUrl : null;
    if (id === "profile") return logos?.profileLogoUrl || given;
    return logos?.items.find((a) => a.id === id)?.url || given;
  }, [choice.logoAssetId, logos, source]);

  function set<K extends keyof SponsorChoice>(key: K, value: SponsorChoice[K]) {
    setChoice((c) => ({ ...c, [key]: value }));
    setChanged(true);
    setProblem("");
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function save() {
    if (!(await validateAndSetErrors(sponsorDesignSchema, choice, setErrors))) return;
    setSaving(true);
    setProblem("");
    const body = { ...choice, sponsorName: choice.sponsorName.trim() };
    const result = saved ? await updateDesign(saved.id, body) : await createDesign(template.id, body);
    setSaving(false);
    if (!result.data) return setProblem(problemOf(result));
    setSaved(result.data);
    setChanged(false);
    onSaved(result.data);
  }

  return (
    <Modal isOpen onClose={onClose} title={template.name} variant="dark" className="max-w-[min(1040px,calc(100vw-2rem))]">
      <p className={cn(HINT, "-mt-3")}>
        {template.sport} · {template.slots.map((s) => s.name).join(", ") || "No slot yet"}. Only your name, logo and colours change; the activity and rewards stay as Dime Droppers set them.
      </p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-col gap-2">
            <span className={EYEBROW}>LIVE PREVIEW</span>
            <BannerPreview template={template} choice={choice} logoUrl={logoUrl} />
          </div>
          {saved?.bannerUrl && (
            <div className="flex flex-col gap-2">
              <span className={EYEBROW}>{changed ? "LAST SAVED BANNER" : "WHAT FANS GET"}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- the banner the server drew (a signed media link) */}
              <img src={saved.bannerUrl} alt={`${template.name} banner as saved`} className={cn("w-full aspect-video rounded-[12px] border border-[#222] object-cover", changed && "opacity-60")} />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5 min-w-0">
          <Input
            label="Name shown to fans"
            name="sponsorName"
            value={choice.sponsorName}
            onChange={(e) => set("sponsorName", e.target.value)}
            maxLength={38}
            counterInLabel
            error={errors.sponsorName}
            variant="dark"
            labelClassName="text-white"
            inputClassName={FIELD}
          />
          <Select
            label="Logo"
            name="logoAssetId"
            value={choice.logoAssetId ?? NO_LOGO}
            onChange={(e) => set("logoAssetId", e.target.value === NO_LOGO ? null : e.target.value)}
            options={logoOptions}
            variant="dark"
            labelClassName="text-white"
          />
          <div className="grid grid-cols-2 gap-4">
            {COLORS.map(([key, label]) => (
              <ColorPicker key={key} label={label} name={key} value={choice[key]} onChange={(v) => set(key, v)} error={errors[key]} variant="dark" />
            ))}
          </div>
          {problem && <p className="text-sm text-red-400">{problem}</p>}
          {saving && <p className={HINT}>Drawing your banner… this takes a second or two.</p>}
        </div>
      </div>

      <ModalActions>
        <Button label={changed ? "Cancel" : "Done"} variant="ghost" onClick={onClose} className={OUTLINE_BUTTON} fullWidth />
        {changed || !saved ? (
          <Button label={saving ? "Saving…" : saved ? "Save changes" : "Save design"} onClick={save} disabled={saving} className={PRIMARY_BUTTON} fullWidth />
        ) : (
          <Button label="Choose slots" onClick={() => onPublish(saved)} className={PRIMARY_BUTTON} fullWidth />
        )}
      </ModalActions>
    </Modal>
  );
}
