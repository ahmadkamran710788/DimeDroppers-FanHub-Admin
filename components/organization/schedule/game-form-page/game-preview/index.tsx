import SectionCard from "@/components/common/section-card";
import FanGameCard from "@/components/organization/schedule/fan-game-card";
import { previewDate, previewTime, type GameForm } from "@/components/organization/schedule/game-form-page/form";
import { withCourt } from "@/components/organization/schedule/game-venue";

interface GamePreviewProps {
  form: GameForm;
  // Left side: the organisation's team, and its full name on hover when orgName is its short name.
  orgName: string;
  orgTitle?: string;
  orgLogoUrl?: string | null;
  // The opponent's own logo (uploaded, saved or its team's); empty for none.
  opponentLogoUrl?: string | null;
}

// Right column "Preview": the live Fan Hub game card for the values on the form. The organisation is on the
// left, tagged (H) or (A) by Home / Away (no tags for a neutral game).
export default function GamePreview({ form, orgName, orgTitle, orgLogoUrl, opponentLogoUrl }: GamePreviewProps) {
  const orgTag = form.homeAway === "home" ? "H" : form.homeAway === "away" ? "A" : null;
  const opponentTag = orgTag === "H" ? "A" : orgTag === "A" ? "H" : null;
  const venue = withCourt(form.location, form.court);

  return (
    // Figma's preview card is a touch lighter (8% white) than the form cards.
    <SectionCard title="Preview" className="bg-white/[0.08]" relaxed>
      <p className="text-base leading-6 text-white">How the game will look on the Schedule and in the Fan Hub app.</p>
      <FanGameCard
        left={{ name: orgName, title: orgTitle, logoUrl: orgLogoUrl, tag: orgTag }}
        // As on the Schedule: the opponent's own logo fills its circle; without one, its initials.
        right={{
          name: form.opponent.trim() || "Opponent",
          logoUrl: opponentLogoUrl,
          tag: opponentTag,
          fill: true,
        }}
        dateLabel={previewDate(form.date)}
        timeLabel={previewTime(form)}
        venue={venue || null}
      />
    </SectionCard>
  );
}
