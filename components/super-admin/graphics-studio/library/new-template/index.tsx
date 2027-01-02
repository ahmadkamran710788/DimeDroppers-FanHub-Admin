"use client";

import { useState } from "react";
import { Choice } from "@/components/super-admin/graphics-studio/campaign-editor/dialogs";
import { FIELD, IconButton, LABEL, NOTE } from "@/components/super-admin/graphics-studio/campaign-editor/fields";
import { ACTIONS, DIALOG_TEXT } from "@/components/super-admin/graphics-studio/dialog";
import { cn } from "@/utils/cn";
import { byId, groups } from "@/utils/graphics-studio/campaigns";
import { GROUP_LABEL } from "@/utils/graphics-studio/templates";
import type { KindOption, TemplateOptions } from "@/utils/types/engagement-templates";

// The editor's dropdown look (".plainselect"): the browser's own <select> with a drawn arrow, as the studio's
// other dropdowns (an agreed exception to the app's Select while the studio copies the developer's).
const SELECT =
  "w-full cursor-pointer appearance-none rounded-[8px] border border-solid border-[#d6dbe3] bg-white bg-[image:var(--gs-select-arrow)] bg-[position:right_10px_center] bg-no-repeat px-[11px] py-[10px] pr-[32px] text-[.9rem] leading-[1.4] text-[#182033] focus:![outline:2px_solid_#c6d6ff] focus:!border-[#416bf5]";

interface NewTemplateBodyProps {
  options: TemplateOptions;
  onCreate: (studioId: string, sport: string) => void;
}

// "New template": the kind first (grouped as the Campaigns tab's categories; the ones that can go live today
// say so), then the sport. The kind's own template becomes the draft.
export default function NewTemplateBody({ options, onCreate }: NewTemplateBodyProps) {
  const [kind, setKind] = useState<KindOption | null>(null);
  const [sport, setSport] = useState("");

  if (!kind) {
    return (
      <>
        <p className={DIALOG_TEXT}>What kind of template? Only Fan engagement (an arcade round, a vote or a prediction) can go live with sponsors today; the others are saved as drafts.</p>
        {options.groups.map((group) => (
          <div key={group.value} className="grid gap-[6px]">
            <span className={LABEL}>{GROUP_LABEL[group.value]}</span>
            {options.kinds
              .filter((k) => k.group === group.value)
              .map((k) => (
                <Choice key={k.value} icon={groups[GROUP_LABEL[k.group]]} title={k.label} desc={k.publishable ? "Can go live · " + k.activities.filter((a) => a.publishable).map((a) => a.label.toLowerCase()).join(", ") : "Draft only for now"} onClick={() => {
                  setKind(k);
                  // The kind's own template's sport, when it is one of the backend's.
                  const own = byId(k.studioId)?.sport.replace("-", "");
                  setSport(options.sports.find((s) => s.value.toLowerCase() === own?.toLowerCase())?.value || options.sports[0]?.value || "");
                }} />
              ))}
          </div>
        ))}
      </>
    );
  }

  return (
    <>
      <p className={DIALOG_TEXT}>
        Which sport is this <strong>{kind.label}</strong> template for? Sponsors can filter the gallery by sport; Multisport shows for every sport.
      </p>
      <label className={FIELD}>
        <span className={LABEL}>Sport</span>
        <select value={sport} onChange={(e) => setSport(e.target.value)} className={SELECT}>
          {options.sports.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <span className={cn(NOTE)}>It starts as a draft with the studio&apos;s {kind.label} design. Change it in the editor, then publish it.</span>
      <div className={ACTIONS}>
        <IconButton icon="back" onClick={() => setKind(null)}>
          Back
        </IconButton>
        <IconButton icon="plus" tone="primary" onClick={() => onCreate(kind.studioId, sport)}>
          Create draft
        </IconButton>
      </div>
    </>
  );
}
