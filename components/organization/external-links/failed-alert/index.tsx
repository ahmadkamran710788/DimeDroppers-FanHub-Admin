import Image from "next/image";
import Button from "@/components/common/button";

interface FailedAlertProps {
  providerName: string;
  // The HTTP status the page answered with, when it answered at all.
  status?: number;
  onOpenLink: () => void;
}

// Figma 6.2 "Alert · Connection failed": what went wrong and what to do, with "Open link" to check the page.
export default function FailedAlert({ providerName, status, onOpenLink }: FailedAlertProps) {
  const problem = status ? `${providerName} returned an error (${status}).` : `${providerName} couldn't be reached.`;
  return (
    <div
      role="alert"
      className="w-full rounded-[8px] border border-[#f24d4d66] bg-[#f24d4d1a] p-4 flex flex-col sm:flex-row sm:items-center gap-4"
    >
      <Image src="/icons/icon-alert-circle-red.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <p className="text-base font-semibold leading-6 text-[#ff8080]">Fans can&apos;t open this link</p>
        <p className="text-sm leading-5 text-[#ffffffcc]">
          {problem} Open the link to check it, paste the correct one and save.
        </p>
      </div>
      <Button variant="glass" label="Open link" onClick={onOpenLink} className="shrink-0 px-6" />
    </div>
  );
}
