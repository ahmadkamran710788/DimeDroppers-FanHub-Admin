"use client";

import { routes } from "@/utils/routes";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import type { OfferOptions } from "@/utils/types/affiliate-program";

// The offer form's choices and limits, from the server (the rate band, scopes, benefit types, receipt window,
// text lengths): never hard-coded (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.1).
export function useOfferOptions() {
  return useAffiliateGet<OfferOptions>(routes.api.merchantOfferOptions);
}
