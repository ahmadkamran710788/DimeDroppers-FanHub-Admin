// A tournament game's row (Schedule → Events and a tournament team's Schedule tab) with under 640px of room: a card with
// the teams and the result on top, then the date and the place on lines of their own.
export const GAME_CARD = {
  row: "@max-[640px]:grid @max-[640px]:grid-cols-[minmax(0,1fr)_auto] @max-[640px]:gap-y-1 @max-[640px]:py-4",
  cell: "@max-[640px]:w-auto @max-[640px]:min-w-0 @max-[640px]:py-0",
  line: "@max-[640px]:order-2 @max-[640px]:col-span-2 @max-[640px]:w-auto @max-[640px]:py-0",
};
