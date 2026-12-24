"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import AssetDetail from "@/components/organization/sponsors/physical-assets/asset-detail";
import AssetsTable from "@/components/organization/sponsors/physical-assets/assets-table";
import { PHYSICAL_ASSETS, today, type PhysicalAsset } from "@/components/organization/sponsors/physical-assets/data";
import RequestChangesDialog from "@/components/organization/sponsors/physical-assets/request-changes-dialog";

interface PhysicalAssetsProps {
  // The asset whose detail page is open, or null for the table.
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

// The Physical Assets tab (Figma 16.3) and an asset's detail page (16.4–16.4e), which takes the place of the whole
// Sponsors page. Runs on mock data until the physical asset artwork API exists; what the organisation does is kept
// in local state, so the table shows it on the way back.
export default function PhysicalAssets({ openId, onOpenChange }: PhysicalAssetsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Changes made here, by asset id, over the mock data.
  const [overrides, setOverrides] = useState<Record<string, Partial<PhysicalAsset>>>({});
  const [asking, setAsking] = useState(false);

  const assets = PHYSICAL_ASSETS.map((a) => ({ ...a, ...overrides[a.id] }));
  const found = assets.find((a) => a.id === openId);
  // Only a sold asset has a detail page.
  const open = found?.sponsor && found.status ? { ...found, sponsor: found.sponsor, status: found.status } : null;

  // Opening an asset or going back starts at the top of the page.
  function go(id: string | null) {
    onOpenChange(id);
    rootRef.current?.closest("main")?.scrollTo({ top: 0 });
  }

  function update(patch: Partial<PhysicalAsset>, message: string) {
    if (!open) return;
    setOverrides((prev) => ({ ...prev, [open.id]: { ...prev[open.id], ...patch } }));
    toast.success(message);
  }

  return (
    <div ref={rootRef}>
      {open ? (
        <>
          <AssetDetail
            asset={open}
            onBack={() => go(null)}
            onRequestChanges={() => setAsking(true)}
            onApprove={() =>
              update({ status: "approved" }, `Artwork approved. ${open.sponsor.name} has been told it’s going to print.`)
            }
            onInstall={() =>
              update({ status: "installed", installed: today() }, `${open.name} is marked installed. ${open.sponsor.name} was notified.`)
            }
            onRemind={() => toast.success(`Reminder sent to ${open.sponsor.name}.`)}
          />
          <RequestChangesDialog
            sponsor={asking ? open.sponsor.name : null}
            onClose={() => setAsking(false)}
            onSend={(note) => {
              setAsking(false);
              update({ status: "changes", note }, `Change request sent to ${open.sponsor.name}.`);
            }}
          />
        </>
      ) : (
        <AssetsTable assets={assets} onView={go} />
      )}
    </div>
  );
}
