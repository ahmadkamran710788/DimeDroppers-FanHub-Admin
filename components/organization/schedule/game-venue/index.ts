// "Main Gym (Court 1)": a game's venue with its Court / Field after it, as the design writes it. Either part can
// be missing; empty when both are.
export function withCourt(location?: string | null, court?: string | null): string {
  const place = location?.trim() ?? "";
  const spot = court?.trim() ?? "";
  return [place, spot && `(${spot})`].filter(Boolean).join(" ");
}
