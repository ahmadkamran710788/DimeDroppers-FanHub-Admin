"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useOrgChat } from "@/components/organization/messages/use-org-chat";

type OrgChatValue = ReturnType<typeof useOrgChat>;

const OrgChatContext = createContext<OrgChatValue | null>(null);

// One poll of the org's conversations for the whole dashboard, so a new message shows up without a reload.
// It keeps polling on every page, so the Communications page opens with the latest list; anything else
// that needs the conversations reads this one instead of polling twice.
export function OrgChatProvider({ children }: { children: ReactNode }) {
  const chat = useOrgChat();
  return <OrgChatContext.Provider value={chat}>{children}</OrgChatContext.Provider>;
}

export function useOrgChatContext(): OrgChatValue {
  const ctx = useContext(OrgChatContext);
  if (!ctx) throw new Error("useOrgChatContext must be used inside <OrgChatProvider>");
  return ctx;
}
