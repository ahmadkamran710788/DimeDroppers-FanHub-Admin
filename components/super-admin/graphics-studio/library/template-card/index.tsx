"use client";

import { useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { CARD_DOT, CARD_FOOT, CARD_ICON, CARD_ICON_LIKED, CARD_NAME, CARD_SUB, COVER, EDIT_HINT } from "@/components/super-admin/graphics-studio/library/card-classes";
import TemplateCanvas from "@/components/super-admin/graphics-studio/library/template-canvas";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { categoryName, isPO, packList, sizes, type LibraryItem } from "@/utils/graphics-studio/library";
import { Partner } from "@/utils/graphics-studio/partner";

// ".phoneCard .cover": a phone's rounded outline, with a blue ring under the pointer.
const PHONE_COVER = "mx-auto max-w-[272px] rounded-[10.4%/4.8%] bg-[#05080d] [box-shadow:0_0_0_2px_#191e24,0_8px_19px_#101d3714] focus-visible:[box-shadow:0_0_0_2px_#191e24,0_8px_19px_#101d3714] gs-max-680:rounded-[10.4%/4.8%] [&:hover]:[box-shadow:0_0_0_3px_#2553ed,0_9px_18px_#1c317526]";

// One Brands or Sports template in the library: its picture, name, sport and pack, and the favourite heart.
export default function TemplateCard({ item }: { item: LibraryItem }) {
  const { favorites, toggleFavorite } = useGraphicsStudio();
  const editor = useBrandEditor();
  const { id, data: d } = item;
  const [, w, h] = sizes[d.format];
  // A saved design shows its own title, its stored picture and the day it was saved, and has a menu, not a heart.
  const personal = item.thumb !== undefined;
  // A Partner Offer is named by its benefit ("$300 OFF") and drawn as a phone.
  const po = isPO(d);
  const name = personal ? d.title : po ? d.text.benefit : categoryName(d), pack = packList(d)[d.p], liked = favorites.includes(id);
  const alt = personal ? name + " · " + d.text.sport : `${name} · ${pack} · ${d.text.sport}`;
  const likeLabel = liked ? "Remove from favorites" : "Add to favorites";
  // A card opens the editor: on the saved copy, or on a fresh copy of the template with the active kit on it.
  const open = () => editor.run((personal ? "openSaved:" : "open:") + id);

  return (
    <article className={cn("relative min-w-0", po && "max-w-[272px]")}>
      <StudioButton onClick={open} className={cn(COVER, po && PHONE_COVER)} style={{ aspectRatio: `${w}/${h}` }} aria-label={`Edit ${alt}`}>
        {personal ? (
          // eslint-disable-next-line @next/next/no-img-element -- a saved design's stored picture (a data URL)
          <img loading="lazy" alt={alt} src={item.thumb} className="block h-auto w-full max-w-none align-baseline" />
        ) : (
          <TemplateCanvas design={d} />
        )}
        <span className={EDIT_HINT}>
          <Icon name="edit" size={16} />
          Edit design
        </span>
      </StudioButton>
      <div className={cn(CARD_FOOT, po && "px-0 pt-[16px] pb-0 gs-max-760:pt-[11px] gs-max-680:pt-[11px]")}>
        <div className="min-w-0 flex-1">
          <StudioButton title={alt} onClick={open} className={cn(CARD_NAME, po && "gs-max-680:text-[.91rem] gs-max-680:leading-[1.3]")}>
            {name}
          </StudioButton>
          <div className={cn(CARD_SUB, po && "gs-max-680:whitespace-normal")}>
            {personal ? new Date(item.updated || 0).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : po ? d.text.sport + " · " + Partner.channels[d.k - 16] : d.text.sport}
            {!po && (
              <>
                <b className={CARD_DOT}>•</b>
                {pack}
              </>
            )}
          </div>
        </div>
        {personal ? (
          <StudioButton kind="iconbtn" title="Design options" aria-label="Design options" onClick={() => editor.run("manage:" + id)} className={CARD_ICON}>
            <Icon name="more" />
          </StudioButton>
        ) : (
          <StudioButton kind="iconbtn" title={likeLabel} aria-label={likeLabel} onClick={() => toggleFavorite(id)} className={cn(CARD_ICON, liked && CARD_ICON_LIKED)}>
            <Icon name="heart" className={cn(liked && "fill-current")} />
          </StudioButton>
        )}
      </div>
    </article>
  );
}
