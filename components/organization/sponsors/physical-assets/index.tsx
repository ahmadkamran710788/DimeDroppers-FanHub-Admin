"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AssetDetail from "@/components/organization/sponsors/physical-assets/asset-detail";
import AssetsTable from "@/components/organization/sponsors/physical-assets/assets-table";
import { SOLD_ASSETS, today, type SoldAsset } from "@/components/organization/sponsors/physical-assets/data";
import { changeNoteSchema } from "@/components/organization/sponsors/physical-assets/schema";
import { validateAndSetErrors } from "@/utils/validation";

// The Physical Assets tab: each physical asset, the sponsor who bought it and the print artwork they uploaded, with
// a detail view to approve it or ask for changes, mark it installed, or remind the sponsor. Runs on mock data until
// the artwork API exists; what the organisation does is kept in local state.
export default function PhysicalAssets() {
  const [mode, setMode] = useState<"list" | "asset">("list");
  const [selectedId, setSelectedId] = useState(SOLD_ASSETS[0].id);
  // Changes made here, by asset id, over the mock data.
  const [overrides, setOverrides] = useState<Record<string, Partial<SoldAsset>>>({});
  const [changesOpen, setChangesOpen] = useState(false);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const assets = SOLD_ASSETS.map((a) => ({ ...a, ...overrides[a.id] }));
  const selected = assets.find((a) => a.id === selectedId) ?? assets[0];

  function resetChanges() {
    setChangesOpen(false);
    setNote("");
    setErrors({});
  }

  function open(id: string) {
    setSelectedId(id);
    resetChanges();
  }

  function update(patch: Partial<SoldAsset>, message: string) {
    setOverrides((prev) => ({ ...prev, [selected.id]: { ...prev[selected.id], ...patch } }));
    resetChanges();
    toast.success(message);
  }

  async function sendChanges() {
    if (!(await validateAndSetErrors(changeNoteSchema, { note }, setErrors))) return;
    update({ status: "changes", note: note.trim() }, `Change request sent to ${selected.sponsor}.`);
  }

  if (mode === "list") {
    return (
      <AssetsTable
        assets={assets}
        onView={(id) => {
          open(id);
          setMode("asset");
        }}
      />
    );
  }

  return (
    <AssetDetail
      assets={assets}
      selected={selected}
      onSelect={open}
      onBack={() => setMode("list")}
      changesOpen={changesOpen}
      onToggleChanges={() => setChangesOpen((v) => !v)}
      note={note}
      noteError={errors.note}
      onNoteChange={(text) => {
        setNote(text);
        if (errors.note) setErrors((prev) => ({ ...prev, note: "" }));
      }}
      onApprove={() =>
        update(
          { status: "approved", checks: (selected.checks ?? []).map((c) => ({ ...c, ok: true })) },
          `Artwork approved. ${selected.sponsor} has been told it’s going to print.`
        )
      }
      onSendChanges={sendChanges}
      onInstall={() =>
        update({ status: "installed", installed: today() }, `${selected.title} is marked installed. ${selected.sponsor} was notified.`)
      }
      onRemind={() => update({ reminded: "today" }, `Reminder sent to ${selected.sponsor}.`)}
    />
  );
}
