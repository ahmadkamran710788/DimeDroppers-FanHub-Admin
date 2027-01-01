"use client";

import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";

// The line under the cards: the "samples are fictional" note, Open project and the guide.
export default function EndNote({ onOpenProject, onHelp }: { onOpenProject: () => void; onHelp: () => void }) {
  return (
    <div className="mt-[52px] flex items-center justify-between gap-[14px] border-t border-solid border-[#dee2e9] pt-[24px] text-[.875rem] text-[#626b7a] gs-max-680:flex-wrap">
      <span>Sample brands, partnerships and offers are fictional. Confirm details before sharing.</span>
      <div className="flex items-center gap-[10px]">
        <StudioButton kind="btn" small onClick={onOpenProject}>
          <Icon name="upload" size={18} />
          Open project
        </StudioButton>
        <StudioButton kind="iconbtn" title="Studio guide" aria-label="Studio guide" onClick={onHelp}>
          <Icon name="help" />
        </StudioButton>
      </div>
    </div>
  );
}
