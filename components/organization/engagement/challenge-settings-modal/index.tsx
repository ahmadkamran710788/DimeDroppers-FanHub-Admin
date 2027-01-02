"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import Toggle from "@/components/common/toggle";
import { campaignRow, saveCampaign } from "@/components/organization/engagement/engagement-rows";
import { backendRequest } from "@/utils/backend-request";
import { routes } from "@/utils/routes";
import type { ChallengeCampaign } from "@/utils/types/engagement";
import type { ChallengeSponsorTemplate } from "@/utils/types/engagement-templates";

// Dark text on the white popup, label left and switch right; the off track is darkened (it is made for dark
// backgrounds).
const ROW = { labelClassName: "text-base text-midnight-navy", className: "w-full justify-between [&_[role=switch][aria-checked=false]]:bg-midnight-navy/20" };

interface ChallengeSettingsModalProps {
  challenge: ChallengeCampaign;
  onClose: () => void;
  // Called after a change, so the list can reload.
  onSaved: () => void;
}

// The gear on a challenge row: allow Dime multipliers and show fans its progress (the on / off switch is
// hidden for now).
// Each switch saves on its own.
export default function ChallengeSettingsModal({ challenge, onClose, onSaved }: ChallengeSettingsModalProps) {
  if (challenge.sponsorTemplate) return <SponsoredChallengeModal challenge={challenge} sponsored={challenge.sponsorTemplate} onClose={onClose} onSaved={onSaved} />;
  return <OwnChallengeModal challenge={challenge} onClose={onClose} onSaved={onSaved} />;
}

// A challenge a sponsor's template runs (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §4): the sponsor, its banner and
// only the on / off switch; the backend refuses any other change. One stopped by the sponsor or Dime Droppers,
// or past its end, can't come back (409, shown here).
function SponsoredChallengeModal({ challenge, sponsored, onClose, onSaved }: ChallengeSettingsModalProps & { sponsored: ChallengeSponsorTemplate }) {
  const [active, setActive] = useState(challenge.status === "ACTIVE");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const locked = challenge.status === "ENDED";

  async function change(on: boolean) {
    if (saving || locked) return;
    setSaving(true);
    setProblem("");
    const result = await backendRequest("PATCH", routes.api.challenge(challenge.id), { body: { status: on ? "ACTIVE" : "INACTIVE" } });
    setSaving(false);
    if (result.message !== undefined) return setProblem(result.message);
    setActive(on);
    onSaved();
  }

  return (
    <Modal isOpen onClose={onClose} title={challenge.title} className="max-w-[min(520px,calc(100vw-2rem))] items-stretch">
      <div className="w-full flex flex-col gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- the sponsor's banner, drawn by the backend */}
        <img src={sponsored.bannerUrl} alt={`${challenge.title} banner`} className="w-full aspect-video rounded-[12px] object-cover" />
        <div className="flex items-center gap-3">
          {sponsored.sponsor.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- the sponsor's logo (a backend link)
            <img src={sponsored.sponsor.logoUrl} alt="" className="size-10 rounded-[8px] object-contain bg-midnight-navy/5 p-1" />
          )}
          <p className="text-base text-midnight-navy">
            Sponsored by <span className="font-semibold">{sponsored.sponsor.name}</span>
          </p>
        </div>
        <Toggle {...ROW} label={locked ? "Active (it has ended and can't be turned back on)" : "Active"} checked={active} onChange={(v) => void change(v)} disabled={saving || locked} />
        <p className="text-sm text-midnight-navy/60">The sponsor set this challenge up from a Dime Droppers template, so its content and rewards can&apos;t be edited here. You can switch it off or back on.</p>
        {problem && <p className="text-sm text-error">{problem}</p>}
      </div>
      <Button label="Done" variant="cta" onClick={onClose} fullWidth />
    </Modal>
  );
}

// The organisation's own challenge.
function OwnChallengeModal({ challenge, onClose, onSaved }: ChallengeSettingsModalProps) {
  const row = campaignRow("challenges", challenge);
  const [values, setValues] = useState({ active: row.active, multiplier: row.multiplier, visibility: row.visibility });
  const [saving, setSaving] = useState(false);

  const change = async (key: keyof typeof values, value: boolean) => {
    setSaving(true);
    const saved = await saveCampaign("challenges", row, { [key]: value });
    setSaving(false);
    if (!saved) return;
    setValues((prev) => ({ ...prev, [key]: value }));
    onSaved();
  };

  return (
    <Modal isOpen onClose={onClose} title={challenge.title} className="max-w-[min(480px,calc(100vw-2rem))] items-stretch">
      <div className="w-full flex flex-col gap-5">
        {/* The Active switch is hidden for now; to bring it back:
        <Toggle
          {...ROW}
          label={row.statusLocked ? "Active (an ended challenge can't be turned back on)" : "Active"}
          checked={values.active}
          onChange={(v) => !saving && !row.statusLocked && void change("active", v)}
        /> */}
        <Toggle {...ROW} label="Allow Dime multipliers" checked={values.multiplier} onChange={(v) => !saving && void change("multiplier", v)} />
        <Toggle
          {...ROW}
          label={row.visibilityLabel}
          checked={values.visibility}
          onChange={(v) => !saving && void change("visibility", v)}
        />
        {row.multiplierNote && <p className="text-sm text-midnight-navy/60">Multipliers are off for all challenges in Settings.</p>}
      </div>
      <Button label="Done" variant="cta" onClick={onClose} fullWidth />
    </Modal>
  );
}
