import GameFormPage from "@/components/organization/schedule/game-form-page";

export default async function Page({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  // Keyed by the game, so moving to another game's form starts fresh.
  return <GameFormPage key={gameId} mode="duplicate" gameId={gameId} />;
}
