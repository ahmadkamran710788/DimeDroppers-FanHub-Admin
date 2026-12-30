"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Tabs from "@/components/common/tabs";
import { routes } from "@/utils/routes";

const TABS = ["Insights", "Shop items", "Recap", "Highlights"] as const;
type Tab = (typeof TABS)[number];

const TAB_COPY: Record<Tab, { title: string; description: string; action: string }> = {
  Insights: {
    title: "Game insights",
    description: "Key stats, trends and takeaways for this game.",
    action: "View Insights",
  },
  "Shop items": {
    title: "Game shop items",
    description: "Merchandise and items fans can buy for this game.",
    action: "View shop items",
  },
  Recap: {
    title: "Game recap",
    description: "Write up and share the story of this game with your fans.",
    action: "View recap",
  },
  Highlights: {
    title: "Game highlights",
    description: "Photos and video clips from this game.",
    action: "View highlights",
  },
};

// Game center screen each tab opens; the insights page doesn't exist yet.
const TAB_ROUTE: Partial<Record<Tab, (gameId: string) => string>> = {
  "Shop items": routes.ui.gameShop,
  Recap: routes.ui.gameRecap,
  Highlights: routes.ui.gameHighlights,
};

interface GameDetailsPanelProps {
  gameId: string;
  // Recap and Highlights only open once the game is played.
  completed: boolean;
}

// Figma "Expanded · Game details" (Schedule 2.2), under an opened row: Insights / Shop items / Recap / Highlights
// tabs with "Preview in Fan Hub", the hint about locked tabs, and the open tab's card with its one action. In a narrow panel
// (the dashboard's table on phones) the tabs wrap and "Preview in Fan Hub" goes under them.
export default function GameDetailsPanel({ gameId, completed }: GameDetailsPanelProps) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Insights");
  const copy = TAB_COPY[tab];

  return (
    <div className="@container px-4 sm:px-6 pt-2 pb-6 flex flex-col gap-4 bg-[#ffffff0a] border-b border-[#ffffff14]">
      <div className="flex items-center gap-4 @max-[500px]:flex-col @max-[500px]:items-start">
        <Tabs
          tabs={TABS}
          active={tab}
          onChange={setTab}
          size="sm"
          disabled={{ Recap: !completed, Highlights: !completed }}
          className="flex-1 min-w-0 @max-[500px]:w-full @max-[500px]:flex-wrap @max-[500px]:gap-x-4 @max-[500px]:gap-y-1"
        />
        <Button
          variant="text"
          label="Preview in Fan Hub"
          icon={<Image src="/icons/icon-external-link-sm.svg" alt="" width={18} height={18} className="size-[18px]" />}
          iconPosition="end"
          // The Fan Hub app has no web preview link yet.
          onClick={() => toast("Fan Hub preview is coming soon.")}
          className="h-auto min-w-0 shrink-0 text-sm font-normal leading-5 text-[#c9c9d1] hover:text-white [&>span]:min-w-[18px] [&>span]:min-h-[18px]"
        />
      </div>
      {!completed && (
        <p className="text-xs leading-[19px] text-[#8a8a94]">Recap and Highlights unlock after the game is completed.</p>
      )}
      <div className="rounded-[12px] p-4 flex flex-col sm:flex-row sm:items-center gap-4 bg-[#ffffff0a] border border-[#ffffff14] overflow-hidden">
        <div
          className="size-12 shrink-0 rounded-[12px] flex items-center justify-center"
          style={{ backgroundImage: "linear-gradient(233.49deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)" }}
        >
          <Image src="/icons/icon-zap.svg" alt="" width={24} height={24} className="size-6" />
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <span className="text-base font-semibold leading-6 text-white">{copy.title}</span>
          <span className="text-sm leading-5 text-[#a8a8b3]">{copy.description}</span>
        </div>
        <Button
          variant="glass"
          size="compact"
          label={copy.action}
          // Figma "Button / Secondary small": 40px tall, 24px each side.
          className="shrink-0 px-6 whitespace-nowrap"
          onClick={() => {
            const route = TAB_ROUTE[tab];
            if (route) router.push(route(gameId));
            else toast("Game insights are coming soon.");
          }}
        />
      </div>
    </div>
  );
}
