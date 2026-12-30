"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import Toggle from "@/components/common/toggle";
import { AREAS, fieldLabel } from "@/components/organization/fanhub-ai/data";
import { formatBubbleTime } from "@/components/organization/messages/helpers";
import { cn } from "@/utils/cn";
import type { AgentArea, AgentSettings, AgentSettingsUpdate } from "@/utils/types/organiser-agent";

interface SettingsModalProps {
  settings: AgentSettings;
  onClose: () => void;
  // Returns whether it saved.
  onSave: (update: AgentSettingsUpdate) => Promise<boolean>;
}

// Figma 8.4 "Modal · Agent settings": the organisation's own switch for its agent (only the organisation controls
// it), on / off, and the areas it may work in. The areas scroll under a fade; the footer ("Not saved yet", Cancel,
// Save) stays. Saved together; takes effect on the agent's next message.
export default function SettingsModal({ settings, onClose, onSave }: SettingsModalProps) {
  const [enabled, setEnabled] = useState(settings.enabled);
  const [areas, setAreas] = useState<Partial<Record<AgentArea, boolean>>>(() =>
    Object.fromEntries(settings.areas.map((a) => [a.family, a.enabled]))
  );
  const [saving, setSaving] = useState(false);

  const changed =
    enabled !== settings.enabled || settings.areas.some((a) => (areas[a.family] ?? true) !== a.enabled);

  // Save stays live as in Figma; with nothing changed it just closes.
  async function save() {
    if (!changed) return onClose();
    setSaving(true);
    const disabledFamilies = settings.areas.filter((a) => areas[a.family] === false).map((a) => a.family);
    const saved = await onSave({ enabled, disabledFamilies });
    setSaving(false);
    if (saved) onClose();
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="dark"
      // Figma draws this one's 1px stroke inside its edge (content 32px in, the footer at 723), so an inset ring instead
      // of the border.
      className="max-w-[min(600px,calc(100vw-2rem))] h-[820px] max-h-[calc(100dvh-2rem)] p-0 gap-0 overflow-hidden max-sm:overflow-y-auto border-0 shadow-[inset_0px_0px_0px_1px_#ffffff1a,0px_24px_64px_0px_#00000080]"
    >
      {/* On phones the whole popup scrolls (the areas alone would have a few lines), its footer staying in view. */}
      <div className="shrink-0 flex flex-col gap-6 px-8 pt-8 pb-6 max-sm:px-5 max-sm:pt-6 max-sm:pb-3">
        <div className="flex flex-col gap-2">
          <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Agent settings</h2>
          <p className="text-sm leading-5 text-[#ffffffb3]">
            Only your organization controls its agent. It works only with your organization&apos;s records, and every change
            waits for your confirm.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-[8px] bg-[#ffffff0f] p-4">
          <div className="min-w-0 flex-1 flex flex-col">
            <span className="text-base font-semibold leading-6 text-white">Agent</span>
            <span className="text-xs leading-[19px] text-[#ffffff99]">
              {enabled ? "On: it answers your messages." : "Off: every message is refused. Your chats stay readable."}
            </span>
          </div>
          <Toggle ariaLabel="Agent on" checked={enabled} onChange={setEnabled} />
        </div>

        <h3 className="text-xs font-medium leading-4 uppercase text-[#ffffff99]">Areas it can work in</h3>
      </div>

      {/* Figma "Scroll area": 32px in on the left, the bar 8px from the right edge; a 48px fade over the list's foot. */}
      <div className="relative flex-1 min-h-0 flex flex-col pr-1 max-sm:flex-none max-sm:pr-0">
        <ul
          className={cn(
            // 4px + the 8px gutter + 20px: the rows end 32px from the edge, the bar 8px from it.
            "panel-scrollbar flex-1 min-h-0 overflow-y-auto pl-8 pr-5 pb-6 flex flex-col max-sm:overflow-visible max-sm:px-5",
            !enabled && "opacity-60"
          )}
        >
          {settings.areas.map(({ family }) => (
            <li key={family} className="shrink-0 flex items-center gap-4 py-3 border-b border-[#ffffff14]">
              <div className="min-w-0 flex-1 flex flex-col">
                <span className="text-base font-medium leading-6 text-white">{AREAS[family]?.label ?? fieldLabel(family)}</span>
                {AREAS[family]?.hint && <span className="text-xs leading-[19px] text-[#ffffff99]">{AREAS[family].hint}</span>}
              </div>
              <Toggle
                ariaLabel={AREAS[family]?.label ?? fieldLabel(family)}
                checked={areas[family] ?? true}
                onChange={(on) => setAreas((prev) => ({ ...prev, [family]: on }))}
              />
            </li>
          ))}
        </ul>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-px right-4 h-12 max-sm:hidden bg-gradient-to-b from-[#13141a00] to-[#13141a]"
        />
      </div>

      <div className="shrink-0 flex items-center gap-4 px-8 py-6 border-t border-[#ffffff14] max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:mx-px max-sm:mb-px max-sm:flex-wrap max-sm:gap-3 max-sm:px-5 max-sm:py-4 max-sm:rounded-b-[15px] max-sm:bg-[#13141a]">
        <p className="min-w-0 flex-1 max-sm:basis-full text-xs leading-[19px] text-[#ffffff80]">
          {changed || !settings.updatedAt ? "Not saved yet" : `Last saved ${formatBubbleTime(settings.updatedAt)}`}
        </p>
        <Button variant="glass" label="Cancel" onClick={onClose} className="px-6 max-sm:flex-1" />
        <Button variant="cta" label={saving ? "Saving…" : "Save"} onClick={() => void save()} disabled={saving} className="max-sm:flex-1" />
      </div>
    </Modal>
  );
}
