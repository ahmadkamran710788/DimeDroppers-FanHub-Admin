"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import SearchInput from "@/components/common/search-input";
import Tabs from "@/components/common/tabs";
import { fetchMembers } from "@/components/organization/messages/chat-api";
import ContactAvatar from "@/components/organization/messages/contact-avatar";
import { CHAT_AVATAR } from "@/components/organization/messages/helpers";
import {
  MEMBER_TABS,
  TAB_AUDIENCE,
  TAB_LABEL,
  tagLabel,
  type ChatAudience,
  type ChatTeam,
  type MemberTab,
  type TeamMember,
  type TeamMembers,
} from "@/components/organization/messages/types";
import { cn } from "@/utils/cn";
import { useIsPhone } from "@/utils/use-is-phone";

// Figma 7.4's text actions over the list: Medium 16/24, "Message all …" white, Cancel at 70%.
const TEXT_ACTION = "cursor-pointer min-w-0 text-base font-medium leading-6 transition-opacity hover:opacity-80";

interface MemberPickerProps {
  team: ChatTeam;
  tab: MemberTab;
  onTabChange: (tab: MemberTab) => void;
  // Fans picked for a group, from the open tab.
  selected: string[];
  onSelectedChange: (next: string[]) => void;
  // The fan whose chat is being opened; the rows wait meanwhile.
  openingFanId: string | null;
  // Picking someone outside select mode opens the direct chat with them.
  onOpenDirect: (member: TeamMember) => void;
  // "Message all <tab>" (that tab) or "Message selected" (CUSTOM, the selected fans).
  onNewGroup: (audience: ChatAudience) => void;
}

// The people of a team the org can message (Figma 7.3–7.4): Players / Parents / Staff / Followers tabs with
// counts, an empty state that says why a tab is empty, and select mode with a count and one clear action.
export default function MemberPicker({
  team,
  tab,
  onTabChange,
  selected,
  onSelectedChange,
  openingFanId,
  onOpenDirect,
  onNewGroup,
}: MemberPickerProps) {
  const isPhone = useIsPhone();
  const [members, setMembers] = useState<TeamMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  // Back from the group form with people still picked: still selecting.
  const [selecting, setSelecting] = useState(selected.length > 0);
  // Bumped by Retry after a failed load.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchMembers(team).then((data) => {
      if (cancelled) return;
      setMembers(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // The id (and kind) covers the team.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team.id, attempt]);

  // The members call failed (the API already toasted why): an error, not an empty team.
  const failed = !loading && members === null;
  const retry = () => {
    setLoading(true);
    setAttempt((n) => n + 1);
  };

  const people = members?.tabs[tab] ?? [];
  // The response holds the whole team, so search filters here instead of refetching.
  const query = search.trim().toLowerCase();
  const rows = people.filter(
    (m) => !query || m.fan.name.toLowerCase().includes(query) || m.fan.email.toLowerCase().includes(query)
  );
  const label = TAB_LABEL[tab].toLowerCase();
  // Select mode only means something on a tab with people (an empty tab shows 7.3's disabled "Pick people").
  const picking = selecting && people.length > 0;

  // A selection belongs to one tab, so "2 of 5 selected" counts that tab's people.
  const changeTab = (next: MemberTab) => {
    onSelectedChange([]);
    setSearch("");
    onTabChange(next);
  };

  const toggle = (fanId: string) =>
    onSelectedChange(selected.includes(fanId) ? selected.filter((id) => id !== fanId) : [...selected, fanId]);

  const stopSelecting = () => {
    setSelecting(false);
    onSelectedChange([]);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 flex flex-col gap-4 pt-4 px-4 sm:px-6">
        {/* Four tabs with counts can be wider than a phone, so the bar scrolls sideways there. */}
        <Tabs
          scroll
          size="panel"
          tabs={MEMBER_TABS}
          labels={TAB_LABEL}
          active={tab}
          onChange={changeTab}
          counts={members?.counts}
          className="shrink-0"
        />

        {loading ? (
          <Loader className="m-auto" />
        ) : failed ? (
          <div className="m-auto flex flex-col items-center gap-3 pb-6 text-center">
            <p className="text-sm leading-5 text-[#ffffff99]">Couldn&apos;t load this team&apos;s members.</p>
            <Button variant="text" label="Try again" onClick={retry} className={cn(TEXT_ACTION, "text-white")} />
          </div>
        ) : people.length === 0 ? (
          <div className="flex-1 min-h-0 flex flex-col justify-center pb-6">
            <EmptyState
              size="sm"
              icon="/icons/icon-users.svg"
              iconSize={24}
              title={`No ${label} with a Fan Hub account yet`}
              description="Only people who joined this team in the Fan Hub app can get messages."
            />
          </div>
        ) : (
          <>
            <SearchInput
              placeholder={isPhone ? "Search people" : "Search by name or email"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search people"
              className="shrink-0"
            />
            <div className="shrink-0 flex items-center justify-between gap-4">
              <Button
                variant="text"
                label={`Message all ${label}`}
                icon={<Image src="/icons/icon-users.svg" alt="" width={24} height={24} className="shrink-0" />}
                onClick={() => onNewGroup(TAB_AUDIENCE[tab])}
                className={cn(TEXT_ACTION, "text-left text-white hover:text-white")}
              />
              {selecting && (
                <Button
                  variant="text"
                  label="Cancel"
                  onClick={stopSelecting}
                  className={cn(TEXT_ACTION, "shrink-0 text-[#ffffffb3]")}
                />
              )}
            </div>
            {/* Out to the pane's edge, so the 12px scrollbar sits in the 24px margin and the rows stay full width. */}
            <div className="sm:-mr-6 sm:pr-3 flex-1 min-h-0 overflow-y-auto panel-scroll max-sm:no-scrollbar sm:[scrollbar-gutter:stable] pb-6 flex flex-col gap-2">
              {rows.length === 0 ? (
                <p className="py-12 text-center text-sm leading-5 text-[#ffffff99]">Nobody matches that search.</p>
              ) : (
                rows.map((m) => {
                  const checked = selected.includes(m.fan.id);
                  // Staff tags differ (Coach, Scorekeeper…); on the other tabs the email tells people apart.
                  const detail = tab === "staff" ? [...m.tags.map(tagLabel), m.fan.email].join(" · ") : m.fan.email;
                  return (
                    // A whole clickable row (checkbox, avatar, two lines), not an action button.
                    <button
                      key={m.fan.id}
                      type="button"
                      onClick={() => (selecting ? toggle(m.fan.id) : onOpenDirect(m))}
                      disabled={openingFanId !== null}
                      aria-pressed={selecting ? checked : undefined}
                      className={cn(
                        "cursor-pointer w-full shrink-0 flex items-center gap-4 max-sm:gap-3 px-4 max-sm:px-3 py-3 rounded-[8px] text-left transition-colors disabled:cursor-wait",
                        selecting && checked ? "bg-[#ffffff14]" : "bg-[#ffffff0a] enabled:hover:bg-[#ffffff14]"
                      )}
                    >
                      {selecting && <Checkbox variant="gradient" checked={checked} />}
                      <ContactAvatar name={m.fan.name} src={m.fan.avatarUrl} className={CHAT_AVATAR} />
                      <span className="flex-1 min-w-0 flex flex-col">
                        <span className="truncate max-sm:whitespace-normal max-sm:wrap-anywhere text-base font-semibold leading-6 text-white">{m.fan.name}</span>
                        <span className="truncate max-sm:whitespace-normal max-sm:wrap-anywhere text-xs leading-[19px] text-[#ffffff99]">{detail}</span>
                      </span>
                      {!selecting &&
                        (openingFanId === m.fan.id ? (
                          <span className="size-5 shrink-0 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
                        ) : (
                          <Image src="/icons/icon-chevron-right-24.svg" alt="" width={24} height={24} className="shrink-0" />
                        ))}
                    </button>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer: how many are picked, and the one primary action. Disabled while nobody can be picked. On
          phones the button takes the whole row, with the count over it. */}
      <div className="shrink-0 flex max-sm:flex-col sm:items-center justify-between gap-4 max-sm:gap-2 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#ffffff14]">
        <p className="min-w-0 truncate max-sm:empty:hidden text-sm leading-5 text-[#ffffffb3]">
          {picking ? `${selected.length} of ${people.length} selected` : ""}
        </p>
        <Button
          variant="cta"
          label={picking ? `Message selected (${selected.length})` : "Pick people for a group"}
          onClick={picking ? () => onNewGroup("CUSTOM") : () => setSelecting(true)}
          disabled={picking ? selected.length === 0 : loading || failed || people.length === 0}
          className="cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-40"
        />
      </div>
    </div>
  );
}
