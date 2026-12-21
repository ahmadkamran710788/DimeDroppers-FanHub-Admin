import SectionCard from "@/components/common/section-card";
import FanGameCard from "@/components/organization/schedule/fan-game-card";
import { previewDate, previewTime, type GameForm } from "@/components/organization/schedule/game-form-page/form";

interface GamePreviewProps {
  form: GameForm;
  // Left side: the organisation's team.
  orgName: string;
  orgLogoUrl?: string | null;
  opponentLogoUrl?: string | null;
}

// Right column "Preview": the live Fan Hub game card for the values on the form. The organisation is on the
// left, tagged (H) or (A) by Home / Away (no tags for a neutral game).
export default function GamePreview({ form, orgName, orgLogoUrl, opponentLogoUrl }: GamePreviewProps) {
  const orgTag = form.homeAway === "home" ? "H" : form.homeAway === "away" ? "A" : null;
  const opponentTag = orgTag === "H" ? "A" : orgTag === "A" ? "H" : null;
  const court = form.court.trim();
  const venue = [form.location.trim(), court && `(${court})`].filter(Boolean).join(" ");

  return (
    // Figma's preview card is a touch lighter (8% white) than the form cards.
    <SectionCard title="Preview" className="bg-white/[0.08]">
      {/* Figma's "normal" line height for Inter 16, rounded to 19px as it draws it (two lines, 38px). */}
      <p className="text-base leading-[19px] text-white">How the game will look on the Schedule and in the Fan Hub app.</p>
      <FanGameCard
        left={{ name: orgName, logoUrl: orgLogoUrl, tag: orgTag }}
        right={{ name: form.opponent.trim() || "Opponent", logoUrl: opponentLogoUrl, tag: opponentTag }}
        dateLabel={previewDate(form.date)}
        timeLabel={previewTime(form)}
        venue={venue || null}
      />
    </SectionCard>
  );
}
