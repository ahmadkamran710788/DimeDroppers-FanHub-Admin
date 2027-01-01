// Development only. The comparison tool (docs/ui/graphics-studio-parity) draws every template with the
// developer's original and with this build and checks the pixels are equal; this hands it this build's
// drawing modules. Nothing is exposed in a production build.

import { config } from "@/config";

export function exposeForParity(api: Record<string, unknown>) {
  if (!config.isDev || typeof window === "undefined") return;
  (window as unknown as { __gsParity?: Record<string, unknown> }).__gsParity = api;
}
