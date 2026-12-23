"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/common/confirm-modal";
import type { RowAction } from "@/components/common/row-actions-menu";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { Campaign } from "@/utils/types/campaign";

type ConfirmKind = "launch" | "end" | "delete";

const CONFIRM: Record<
  ConfirmKind,
  { title: string; confirmLabel: string; busyLabel: string; destructive: boolean; message: (c: Campaign) => string }
> = {
  launch: {
    title: "Launch Campaign",
    confirmLabel: "Launch",
    busyLabel: "Launching…",
    destructive: false,
    message: (c) => `"${c.title}" goes live in the Fan Hub app and every fan following the school gets a "New fundraiser" notification.`,
  },
  end: {
    title: "End Campaign",
    confirmLabel: "End Campaign",
    busyLabel: "Ending…",
    destructive: true,
    message: (c) => `"${c.title}" stops taking donations. Fans can still see it, and you can reopen it later.`,
  },
  delete: {
    title: "Delete Campaign",
    confirmLabel: "Delete",
    busyLabel: "Deleting…",
    destructive: true,
    message: (c) =>
      c.status === "DRAFT"
        ? `The draft "${c.title}" will be deleted for good.`
        : `"${c.title}" will be cancelled and hidden from fans. Its donation history is kept.`,
  },
};

const isPastEndDate = (c: Campaign) => new Date(c.endDate).getTime() <= Date.now();

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

// What can still be done to a campaign. Game-day drives belong to the live scorekeeper flow and cancelled ones are
// history; an ended campaign whose end date has passed can't be reopened, so it has nothing left (Figma leaves its
// Actions cell empty).
export const hasCampaignActions = (c: Campaign) =>
  !c.scheduleEventId && c.status !== "CANCELLED" && !(c.isEnded && isPastEndDate(c) && c.status !== "DRAFT");

// A campaign row's menu (Edit / Launch / End / Reopen / Delete or Cancel) and the confirmation it opens.
// `onChanged` refetches the campaigns (and stats) after one changed. apiCall toasts failures itself.
export function useCampaignActions(onChanged: () => void) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<{ kind: ConfirmKind; campaign: Campaign } | null>(null);

  const patchStatus = async (c: Campaign, status: "ACTIVE" | "ENDED", successMessage: string) => {
    const { success } = await apiCall({
      endpoint: routes.api.campaign(c.id),
      method: "PATCH",
      data: { status },
      showSuccessToast: true,
      successMessage,
    });
    if (success) onChanged();
    return success;
  };

  const runConfirm = async ({ kind, campaign: c }: { kind: ConfirmKind; campaign: Campaign }) => {
    if (kind === "launch") return patchStatus(c, "ACTIVE", "Campaign launched");
    if (kind === "end") return patchStatus(c, "ENDED", "Campaign ended");
    const { success } = await apiCall({
      endpoint: routes.api.campaign(c.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: c.status === "DRAFT" ? "Draft deleted" : "Campaign cancelled",
    });
    if (success) onChanged();
    return success;
  };

  const actionsFor = (c: Campaign): RowAction[] => [
    { label: "Edit Campaign", icon: menuIcon("edit"), onSelect: () => router.push(routes.ui.editFundraisingCampaign(c.id)) },
    ...(c.status === "DRAFT"
      ? [{ label: "Launch Campaign", icon: menuIcon("eye"), onSelect: () => setConfirm({ kind: "launch", campaign: c }) }]
      : []),
    ...(c.status === "ACTIVE" && !c.isEnded
      ? [{ label: "End Campaign", icon: menuIcon("check-circle"), onSelect: () => setConfirm({ kind: "end", campaign: c }) }]
      : []),
    // Reopening only makes sense while the end date is still ahead.
    ...(c.status === "ENDED" && !isPastEndDate(c)
      ? [{ label: "Reopen Campaign", icon: menuIcon("eye"), onSelect: () => void patchStatus(c, "ACTIVE", "Campaign reopened") }]
      : []),
    {
      label: c.status === "DRAFT" ? "Delete Draft" : "Cancel Campaign",
      // Figma 1401:12184: the red x-circle.
      icon: menuIcon("x-circle"),
      variant: "destructive",
      onSelect: () => setConfirm({ kind: "delete", campaign: c }),
    },
  ];

  const settings = confirm ? CONFIRM[confirm.kind] : null;
  const confirmModal = (
    <ConfirmModal
      isOpen={!!confirm}
      onClose={() => setConfirm(null)}
      title={settings?.title ?? ""}
      message={confirm && settings ? settings.message(confirm.campaign) : ""}
      confirmLabel={settings?.confirmLabel ?? ""}
      busyLabel={settings?.busyLabel ?? ""}
      destructive={settings?.destructive}
      onConfirm={() => (confirm ? runConfirm(confirm) : Promise.resolve(false))}
    />
  );

  return { actionsFor, confirmModal };
}
