import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Required for the `unauthorized()` API used by utils/api-request on 401 responses.
    authInterrupts: true,
  },
  // Find Organizations and Campaign Planner became tabs of the Sponsorships page, Payment Methods became
  // Billing Info and Merchant Program became Affiliate Program; old links still land (the query, e.g. Stripe's
  // ?setup=, is passed on).
  async redirects() {
    return [
      { source: "/sponsor/find-organizations", destination: "/sponsor/sponsorships?tab=find", permanent: false },
      { source: "/sponsor/campaign-planner", destination: "/sponsor/sponsorships?tab=planner", permanent: false },
      { source: "/sponsor/payment-methods", destination: "/sponsor/billing-info", permanent: false },
      // Merchant Program was renamed Affiliate Program.
      { source: "/sponsor/merchant-program/:path*", destination: "/sponsor/affiliate-program/:path*", permanent: false },
      // Receipts were replaced by card purchases (fans pay with a linked card, no receipts to review).
      {
        source: "/sponsor/affiliate-program/receipts",
        destination: "/sponsor/affiliate-program/card-purchases",
        permanent: false,
      },
      // The Organizations tab was removed: organizations are picked on each offer.
      {
        source: "/sponsor/affiliate-program/organizations",
        destination: "/sponsor/affiliate-program/offers",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        // The photobooth image cache's service worker (utils/photobooth-image-cache): never cached, so an
        // update reaches browsers on the next visit.
        source: "/photobooth-sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
