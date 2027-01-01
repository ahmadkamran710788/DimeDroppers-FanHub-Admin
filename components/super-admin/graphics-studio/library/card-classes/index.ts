// The classes every library card shares (the original's .cover, .edit-hint, .cardfoot, .cardname, .sub and the
// small round buttons in the card's foot), so a template card and a campaign card stay the same.

// ".cover": the card's picture, which lifts under the pointer and shows "Edit design".
export const COVER =
  "group relative isolate block w-full overflow-hidden rounded-[11px] bg-[#e7eaf1] [box-shadow:0_1px_4px_#101c330d] [transition:transform_.16s,box-shadow_.16s] after:pointer-events-none after:absolute after:inset-0 after:box-content after:rounded-[inherit] after:content-[''] after:[box-shadow:inset_0_0_0_1px_#131f3210] focus-visible:[box-shadow:0_5px_17px_#14243f25] focus-visible:[transform:translateY(-3px)] gs-max-680:rounded-[8px] [&:hover]:[box-shadow:0_5px_17px_#14243f25] [&:hover]:[transform:translateY(-3px)]";
export const EDIT_HINT =
  "absolute bottom-[13px] left-1/2 flex items-center gap-[7px] rounded-[20px] bg-white px-[14px] py-[8px] text-[.875rem] font-semibold text-[#141923] opacity-0 [box-shadow:0_2px_16px_#0002] [transform:translateY(8px)] [transition:all_.17s] [translate:-50%_0] group-[:focus-visible]:opacity-100 group-[:focus-visible]:[transform:none] group-[:hover]:opacity-100 group-[:hover]:[transform:none]";
export const CARD_FOOT = "flex items-start gap-[4px] pt-[12px] gs-max-680:pt-[9px]";
export const CARD_NAME = "block max-w-full overflow-hidden text-left text-[1rem] font-semibold tracking-[-.02em] text-ellipsis gs-max-815:text-[.96rem] gs-max-680:text-[.915rem] gs-max-680:leading-[1.3] gs-max-680:whitespace-normal";
export const CARD_SUB = "mt-[3px] overflow-hidden text-[.862rem] text-ellipsis whitespace-nowrap text-[#626b7a] gs-max-815:text-[13px] gs-max-815:whitespace-normal gs-max-680:text-[12px]";
// The dot between two facts in the sub line.
export const CARD_DOT = "mx-[6px] text-[13px] font-normal text-[#a1a9b7] gs-max-815:mx-[3px]";
// ".cardfoot .iconbtn": the heart and the "more" button.
export const CARD_ICON = "mt-[-3px] mr-[-5px] text-[#778092] gs-max-680:size-[28px]";
export const CARD_ICON_LIKED = "text-[#e13a64]";
// A picture drawn on a canvas inside a cover.
export const CARD_CANVAS = "block h-auto w-full align-baseline";
