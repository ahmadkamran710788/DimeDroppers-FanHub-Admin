"use client";

import { useEffect, useRef } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { CARD_CANVAS, CARD_DOT, CARD_FOOT, CARD_ICON, CARD_ICON_LIKED, CARD_NAME, CARD_SUB, COVER, EDIT_HINT } from "@/components/super-admin/graphics-studio/library/card-classes";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { draw, groups } from "@/utils/graphics-studio/campaigns";
import type { CampaignItem } from "@/utils/graphics-studio/library";

// The group icon's colour in a card's sub line.
const GROUP_COLOR: Record<string, string> = { Challenges: "text-[#b46900]", Quests: "text-[#12826d]", Predictions: "text-[#335cd8]", Voting: "text-[#8748c8]" };

// A campaign's banner on its card, drawn once when the card comes within 420px of the window.
function CampaignCanvas({ item }: { item: CampaignItem }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { tell } = useGraphicsStudio();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lazy = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        lazy.disconnect();
        draw(el, item.campaign).catch((e: Error) => tell(e.message, true));
      },
      { rootMargin: "420px" },
    );
    lazy.observe(el);
    return () => lazy.disconnect();
  }, [item, tell]);

  return <canvas ref={ref} width={960} height={540} aria-hidden="true" className={CARD_CANVAS} />;
}

interface CampaignCardProps {
  item: CampaignItem;
  // On the Campaigns tab (the original's ".campaignGrid"): a few sizes there differ from a campaign card among
  // the Saved designs or Favorites.
  ownTab: boolean;
  // The Campaigns tab can show its cards as rows.
  list: boolean;
  // A saved campaign: its stored picture and date, and no heart.
  personal: boolean;
  onEdit: () => void;
  onOptions: () => void;
}

// One campaign in the library: its banner, name, group and kind, the favourite heart and the options button.
export default function CampaignCard({ item, ownTab, list, personal, onEdit, onOptions }: CampaignCardProps) {
  const { favorites, toggleFavorite } = useGraphicsStudio();
  const { id, campaign: d, thumb, updated } = item;
  const liked = favorites.includes(id);
  const group = d.group === "Voting" ? "Voting" : d.group.slice(0, -1);
  const likeLabel = liked ? "Remove from favorites" : "Add to favorites";
  // In a row the two small buttons lose their offset and are 30px on phones.
  const iconClass = cn(CARD_ICON, list && "m-0 gs-max-680:size-[30px]");

  return (
    <article className={cn("relative min-w-0", list && "flex items-center gap-[22px] border-b border-solid border-[#dee2e9] py-[14px] gs-max-815:gap-[14px]")}>
      <StudioButton onClick={onEdit} aria-label={`Edit ${d.name}`} className={cn(COVER, "[aspect-ratio:16/9]", list && "w-[180px] shrink-0 gs-max-815:w-[128px] gs-max-570:w-[35%]")}>
        {personal ? (
          // eslint-disable-next-line @next/next/no-img-element -- a saved design's stored picture (a data URL)
          <img loading="lazy" src={thumb} alt="" className="block h-auto w-full max-w-none align-baseline" />
        ) : (
          <CampaignCanvas item={item} />
        )}
        <span className={cn(EDIT_HINT, ownTab && "whitespace-nowrap", list && "gs-max-680:hidden")}>
          <Icon name="edit" size={16} />
          Edit campaign
        </span>
      </StudioButton>
      <div className={cn(CARD_FOOT, list && "min-w-0 flex-1 items-center p-0 gs-max-680:flex-wrap gs-max-680:gap-[3px] gs-max-680:p-0")}>
        <div className={cn("min-w-0 flex-1", list && "gs-max-680:basis-full")}>
          <StudioButton title={d.name} onClick={onEdit} className={cn(CARD_NAME, ownTab && "gs-max-570:text-[1rem]")}>
            {d.name}
          </StudioButton>
          <div data-group={d.group} className={cn(CARD_SUB, ownTab && "gs-max-570:text-[.875rem]")}>
            <Icon name={groups[d.group]} size={16} className={cn("mr-[5px] align-[-3px]", GROUP_COLOR[d.group])} />
            {group}
            <b className={CARD_DOT}>•</b>
            {d.kind}
            {personal && updated ? " · " + new Date(updated).toLocaleDateString() : ""}
          </div>
        </div>
        {!personal && (
          <StudioButton kind="iconbtn" title={likeLabel} aria-label={likeLabel} onClick={() => toggleFavorite(id)} className={cn(iconClass, liked && CARD_ICON_LIKED)}>
            <Icon name="heart" className={cn(liked && "fill-current")} />
          </StudioButton>
        )}
        <StudioButton kind="iconbtn" title={"Options for " + d.name} aria-label={"Options for " + d.name} onClick={onOptions} className={iconClass}>
          <Icon name="more" />
        </StudioButton>
      </div>
    </article>
  );
}
