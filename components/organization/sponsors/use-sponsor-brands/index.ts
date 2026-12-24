"use client";

import { useEffect, useState } from "react";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { OrgSponsors, SponsorLogos } from "@/utils/types/org-sponsors";

export interface SponsorBrand {
  // The sponsor's brand name, as fans see it.
  name: string;
  logoUrl: string | null;
}

// The logo a screen draws: the circular one when that's the sponsor's main logo, else the landscape one (servers
// before 24 Nov 2026 send no mainLogoUrl).
const mainLogo = (logos: SponsorLogos | null, fallback: string | null) =>
  (logos?.mainLogoUrl !== undefined ? logos.mainLogoUrl : logos?.logoUrl) ?? fallback;

// The brand name and logo of each order's sponsor, by order id. A sponsorship (GET /activations) carries neither,
// so they come from GET /org/sponsor-packages/sponsors?status=ALL, whose sponsors list the orders they placed.
// Empty until loaded, and when the call fails (the rows then fall back to the activation's own sponsor name).
export function useSponsorBrands(): Map<string, SponsorBrand> {
  const [brands, setBrands] = useState<Map<string, SponsorBrand>>(() => new Map());

  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: OrgSponsors[] }>({ endpoint: routes.api.orgSponsors, method: "GET", data: { status: "ALL" } }).then(
      (result) => {
        if (cancelled || !result.success) return;
        const byOrder = new Map<string, SponsorBrand>();
        for (const sponsor of result.data?.data?.[0]?.sponsors ?? []) {
          const brand = { name: sponsor.name, logoUrl: mainLogo(sponsor.logos, sponsor.logoUrl) };
          for (const pkg of sponsor.packages ?? []) byOrder.set(pkg.orderId, brand);
        }
        setBrands(byOrder);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return brands;
}
