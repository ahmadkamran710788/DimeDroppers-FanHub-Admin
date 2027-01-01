"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import StatusPill from "@/components/common/status-pill";
import { HeadCell, RULE, SUB, TITLE, BODY } from "@/components/common/table-cells";
import Tabs from "@/components/common/tabs";
import SponsorLogo from "@/components/organization/sponsors/sponsor-logo";
import SponsorshipSummary, { type BreakdownRow, type TopSponsor } from "@/components/organization/sponsors/sponsorship-summary";
import { useSponsorBrands, type SponsorBrand } from "@/components/organization/sponsors/use-sponsor-brands";
import { formatCents, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { gamesSummary } from "@/components/sponsor/package-splits/data";
import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { PackageActivation, PackageActivationsPage, PackageActivationStatus } from "@/utils/types/sponsor-packages";

const PAGE_SIZE = 10;
// The stat tiles and the two cards under the table read the active sponsorships, up to the API's page cap.
const ACTIVE_LIMIT = 100;
const TABS = ["All", "Active", "Expired", "Cancelled"] as const;
type Tab = (typeof TABS)[number];
const TAB_STATUS: Record<Tab, PackageActivationStatus | undefined> = {
  All: undefined,
  Active: "ACTIVE",
  Expired: "EXPIRED",
  Cancelled: "CANCELLED",
};

// Figma 1492:13733 at its 1072px table: Sponsor 304 (the rest when wider), Package 328, Event 216, Value 112, Status 112.
const COLUMNS = "grid grid-cols-[minmax(304px,1fr)_328px_216px_112px_112px] @max-[1072px]:grid-cols-[minmax(0,304fr)_minmax(0,328fr)_minmax(0,216fr)_minmax(min-content,112fr)_minmax(min-content,112fr)]";

// Figma's chips: Active green with navy text, Expired and Cancelled a 12% white with white text at 70%.
const STATUS_CHIP: Record<PackageActivationStatus, { fill: string; text: string }> = {
  ACTIVE: { fill: "bg-success", text: "text-midnight-navy" },
  EXPIRED: { fill: "bg-[#ffffff1f]", text: "text-white/70" },
  CANCELLED: { fill: "bg-[#ffffff1f]", text: "text-white/70" },
  // The API never lists unpaid sponsorships to the organisation; here only to complete the type.
  PENDING_PAYMENT: { fill: "bg-[#ffffff1f]", text: "text-white/70" },
  PAYMENT_FAILED: { fill: "bg-[#ffffff1f]", text: "text-white/70" },
};

const statusLabel = (status: PackageActivationStatus) => {
  const words = status.toLowerCase().split("_").join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// The sponsor's brand name as fans see it, else the name on the sponsorship.
const sponsorName = (a: PackageActivation, brand: SponsorBrand | undefined) =>
  brand?.name || a.sponsor.brandName || a.sponsor.name || "Sponsor";

// "Package · 21 games · Dec 22, 2026 – Feb 17, 2027" or "Physical asset · 10 ft × 10 ft".
const packageLine = (a: PackageActivation) =>
  (a.kind === "PHYSICAL_ASSET" ? ["Physical asset", a.physicalAsset?.size] : ["Package", gamesSummary(a.games)])
    .filter(Boolean)
    .join(" · ");

// "$4,620" for whole dollars, "$4,620.50" otherwise (the stat tile's value).
const wholeMoney = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);

interface Loaded {
  key: string;
  page?: PackageActivationsPage;
  error?: string;
}

// The Sponsorships tab (Figma 16.1, 1492:13630; empty 16.1b, 1492:13916): who bought which of the organisation's
// packages and physical assets (GET /org/sponsor-packages/activations), filtered by status, with the active ones
// counted in the stat tiles, broken down by package and ranked by value under the table.
export default function SponsorshipsList() {
  const [tab, setTab] = useState<Tab>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState<Loaded | null>(null);
  const [active, setActive] = useState<PackageActivationsPage | null>(null);
  const brands = useSponsorBrands();
  const cardRef = useRef<HTMLElement>(null);

  // The active ones, for the stat tiles and the cards under the table.
  useEffect(() => {
    sponsorRequest<PackageActivationsPage>("GET", routes.api.orgSponsorActivations, {
      params: { status: "ACTIVE", page: 1, limit: ACTIVE_LIMIT },
    }).then((r) => {
      if (r.view) setActive(r.view);
      else toast.error(r.message ?? "Couldn't load your sponsors.");
    });
  }, []);

  const key = `${tab}|${page}`;
  useEffect(() => {
    let cancelled = false;
    sponsorRequest<PackageActivationsPage>("GET", routes.api.orgSponsorActivations, {
      params: { status: TAB_STATUS[tab], page, limit: PAGE_SIZE },
    }).then((r) => {
      if (!cancelled) setList({ key, page: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [key, tab, page]);

  const loading = list?.key !== key;
  const current = loading ? undefined : list?.page;
  const q = query.trim().toLowerCase();
  // The API has no search: it narrows the page shown.
  const rows = (current?.items ?? []).filter(
    (a) =>
      !q ||
      [sponsorName(a, brands.get(a.id)), a.sponsor.name ?? "", a.packageName, a.event?.name ?? ""].some((v) =>
        v.toLowerCase().includes(q)
      )
  );
  const total = current?.pagination.total ?? 0;
  const pageCount = Math.max(1, current?.pagination.totalPages ?? 1);
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  const activeItems = useMemo(() => active?.items ?? [], [active]);
  const activeValue = activeItems.reduce((sum, a) => sum + a.totalCents, 0);
  const sponsorCount = new Set(activeItems.map((a) => a.sponsorFanHubUserId ?? sponsorName(a, brands.get(a.id)))).size;

  const stats: Stat[] = [
    { label: "Active Sponsorships", value: String(active?.pagination.total ?? 0), caption: "Packages and physical assets" },
    { label: "Active Value", value: wholeMoney(activeValue), caption: "Of the active ones" },
    { label: "Sponsors", value: String(sponsorCount), caption: "With an active sponsorship" },
    { label: "Physical Assets", value: String(activeItems.filter((a) => a.kind === "PHYSICAL_ASSET").length), caption: "Active" },
  ];

  // The active ones by package, the physical assets together, most first.
  const breakdown: BreakdownRow[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of activeItems) {
      const label = a.kind === "PHYSICAL_ASSET" ? "Physical Assets" : a.packageName;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts.entries()].sort((x, y) => y[1] - x[1]).map(([label, count]) => ({ label, count }));
  }, [activeItems]);

  // The three sponsors with the most active value.
  const topSponsors: TopSponsor[] = useMemo(() => {
    const bySponsor = new Map<string, TopSponsor>();
    for (const a of activeItems) {
      const brand = brands.get(a.id);
      const name = sponsorName(a, brand);
      const id = a.sponsorFanHubUserId ?? name;
      const prev = bySponsor.get(id);
      bySponsor.set(id, { id, name, logoUrl: brand?.logoUrl ?? null, cents: (prev?.cents ?? 0) + a.totalCents });
    }
    return [...bySponsor.values()].sort((x, y) => y.cents - x.cents).slice(0, 3);
  }, [activeItems, brands]);

  return (
    <div className="flex flex-col gap-10">
      {/* Stat tiles */}
      <StatGrid className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-10">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} tall plainZero />
        ))}
      </StatGrid>

      {/* Sponsorships */}
      <section ref={cardRef} className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0">
        <Tabs
          tabs={TABS}
          active={tab}
          size="panel"
          onChange={(t) => {
            setTab(t);
            setPage(1);
          }}
        />

        <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search sponsorships" />

        {loading ? (
          <Loader />
        ) : total === 0 ? (
          <EmptyState
            icon="/icons/icon-briefcase-24.svg"
            iconSize={24}
            size="sm"
            title={list?.error ? "Couldn't load your sponsorships" : "No sponsorships yet"}
            description={list?.error ?? "When a sponsor buys a package or a physical asset, it will show up here."}
          />
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto" data-stack="wide">
              <div className={COLUMNS} data-table>
                <HeadCell className="pl-4">Sponsor</HeadCell>
                <HeadCell>Package</HeadCell>
                <HeadCell>Event</HeadCell>
                <HeadCell className="justify-end pr-8">Value</HeadCell>
                <HeadCell className="pr-4">Status</HeadCell>

                {rows.length === 0 ? (
                  <p className="col-span-full py-12 text-center text-sm text-white/40">No sponsorships match your search.</p>
                ) : (
                  rows.map((a) => {
                    const brand = brands.get(a.id);
                    const name = sponsorName(a, brand);
                    const chip = STATUS_CHIP[a.status];
                    return (
                      <div key={a.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
                        <div data-main className="min-w-0 pl-4 pr-2 flex items-center gap-2">
                          <SponsorLogo name={name} src={brand?.logoUrl} />
                          <p className={cn(TITLE, "flex-1 min-w-0 break-words")}>{name}</p>
                        </div>
                        <div data-label="Package" data-wide className="min-w-0 px-2 flex flex-col gap-1 break-words">
                          <p className={TITLE}>{a.packageName}</p>
                          <p className={SUB}>{packageLine(a)}</p>
                        </div>
                        <p data-label="Event" data-wide className={cn(BODY, "min-w-0 px-2 break-words")}>{a.event?.name ?? "Season"}</p>
                        <p data-label="Value" className={cn(BODY, "min-w-0 pl-2 pr-8 text-right whitespace-nowrap")}>{formatCents(a.totalCents, a.currency)}</p>
                        <div data-label="Status" className="pl-2 pr-4 flex">
                          <StatusPill label={statusLabel(a.status)} color={chip.fill} textClassName={chip.text} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={setPage}
              summary={`Showing ${from} to ${to} of ${plural(total, "sponsorship")}`}
            />
          </div>
        )}
      </section>

      <SponsorshipSummary
        activeCount={activeItems.length}
        breakdown={breakdown}
        topSponsors={topSponsors}
        onViewAll={() => {
          setTab("Active");
          setPage(1);
          cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </div>
  );
}
