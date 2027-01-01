// What the studio shows while its fonts and sample photos load, as in the original. `message` replaces the
// spinner when the studio couldn't start.
export default function Splash({ message }: { message?: string }) {
  if (message) return <>{message}</>;
  return (
    <div className="flex min-h-[80vh] items-center justify-center gap-[16px] text-[#616c7e]">
      <div className="size-[24px] animate-[twirl_.65s_linear_infinite] rounded-[50%] border-[3px] border-solid border-[#dde6ff] border-t-[#2553ed]" />
      Preparing the template library…
    </div>
  );
}
