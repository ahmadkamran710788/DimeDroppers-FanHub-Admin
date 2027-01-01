// The developer's mobile campaign view (public/graphics-studio/mobile.js with mobile.css), loaded as it is.
// The same two files go, byte for byte, into every exported project ZIP for the mobile team, so the editor's
// phone preview must run that exact code and not a rewrite of it.

import type { CampaignDesign } from "@/utils/graphics-studio/campaign-art";
import { routes } from "@/utils/routes";

export interface MobileIntent {
  type: "start" | "step" | "finish" | "submit";
  templateId: string;
  stepIndex?: number;
  selectedIndex: number;
  scores?: number[];
}

interface MobileOptions {
  // Local state only: nothing is sent and no reward is given.
  demo?: boolean;
  onAction?: (intent: MobileIntent) => Promise<unknown>;
  onBack?: () => void;
  // What stands in for the banner (the editor passes a canvas it draws on).
  mediaHTML?: string;
}

export interface MobilePlayer {
  reset: () => void;
}

type DimeMobile = (root: HTMLElement, design: CampaignDesign, options?: MobileOptions) => MobilePlayer;

let loading: Promise<DimeMobile> | null = null;

// The runtime's entry function, once its script has loaded (it is added to the page the first time).
export function loadMobileRuntime(): Promise<DimeMobile> {
  return (loading ||= new Promise<DimeMobile>((resolve, reject) => {
    const ready = () => (window as unknown as { DimeMobile?: DimeMobile }).DimeMobile;
    const existing = ready();
    if (existing) return resolve(existing);
    const script = document.createElement("script");
    script.src = routes.ui.superAdmin.graphicsStudioAsset("mobile.js");
    script.onload = () => {
      const fn = ready();
      if (fn) resolve(fn);
      else reject(Error("The mobile preview could not start. Reload the studio and try again."));
    };
    script.onerror = () => {
      loading = null;
      reject(Error("The mobile preview could not load. Reload the studio and try again."));
    };
    document.head.append(script);
  }));
}
