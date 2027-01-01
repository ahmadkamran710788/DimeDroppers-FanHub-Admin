import { cn } from "@/utils/cn";

// The phone frame around the mobile preview (the original's `phone(id)`): a status bar reading 9:41 and an
// empty box the developer's mobile view is mounted in. React leaves that box alone; the mobile view writes
// its own markup there.
export default function Phone({ id, inDialog = false }: { id: string; inDialog?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex h-[min(100%,782px)] w-full max-w-[370px] flex-col overflow-hidden rounded-[39px] border-[3px] border-solid border-[#252830] bg-[#090b0f] px-[5px] pt-[6px] pb-[12px] [box-shadow:0_7px_24px_#1519212e,inset_0_0_0_1px_#000] after:absolute after:bottom-[6px] after:left-[32%] after:box-content after:h-[4px] after:w-[36%] after:rounded-[8px] after:bg-white after:content-['']",
        // In the preview dialog it is a little wider and, on a phone, loses its frame and fills the screen.
        inDialog && "h-full max-w-[385px] gs-max-670:max-w-full gs-max-670:rounded-none gs-max-670:border-none gs-max-670:p-0 gs-max-670:[box-shadow:none] gs-max-670:after:hidden",
      )}
    >
      <div className={cn("relative flex items-center justify-between px-[17px] pt-[4px] pb-[6px] text-[12px] font-bold text-white", inDialog && "gs-max-670:hidden")}>
        <span>9:41</span>
        <i className="absolute left-[37%] h-[21px] w-[26%] rounded-[30px] bg-[#020305]" />
        <svg width="56" height="13" viewBox="0 0 56 13" fill="currentColor" className="inline shrink-0 align-baseline">
          <path d="M0 11V8H3V11ZM4 11V6H7V11ZM8 11V4H11V11ZM12 11V2H15V11Z" />
          <path d="M18 5Q25-2 32 5L25 12Z" />
          <rect x="36" y="2" width="17" height="9" rx="2" stroke="currentColor" fill="none" />
          <rect x="37.5" y="3.5" width="14" height="6" rx="1" />
          <path d="M54 5H56V8H54Z" />
        </svg>
      </div>
      <div id={id} className={cn("rounded-[0_0_25px_25px]", inDialog && "gs-max-670:rounded-none")} />
    </div>
  );
}
