"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import FilterDropdown from "@/components/common/filter-dropdown";
import PageHeading from "@/components/common/page-heading";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import StatCard from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import {
  PRODUCT_TYPE_LABEL,
  type ProductStatus,
  type ProductType,
  type TeamShopProduct,
} from "@/components/organization/team-shop/data";
import TeamSwitcher from "@/components/organization/team-shop/team-switcher";
import { TEAMS } from "@/components/organization/teams/data";
import { useTeamShop } from "@/context/team-shop";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/helper";

const PAGE_SIZE = 10;
const TABS = ["All", "Merch & apparel", "Videos", "Digital collectibles"] as const;
type Tab = (typeof TABS)[number];
const TAB_TYPE: Partial<Record<Tab, ProductType>> = {
  "Merch & apparel": "Merch",
  Videos: "Video",
  "Digital collectibles": "Collectible",
};

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Active", value: "Active" },
  { label: "Draft", value: "Draft" },
];

// Figma "Chip": 90% fills behind white Inter Medium 12/16.
const TYPE_CHIP: Record<ProductType, string> = {
  Merch: "bg-[#4073ffe6]",
  Video: "bg-[#804de5e6]",
  Collectible: "bg-[#1a9999e6]",
};
// Figma "Chip" (Team Shop): Active a solid #65c162 pill with navy text, Draft 12% white with 70% white text.
const STATUS_CHIP: Record<ProductStatus, { color: string; text: string }> = {
  Active: { color: "bg-[#65c162]", text: "text-[#0b1c2d]" },
  Draft: { color: "bg-[#ffffff1f]", text: "text-[#ffffffb3]" },
};

// Figma at its 1072px table: Product 332, Type 176, Price 160, Details 144, Status 120, Actions 140. Any other width
// is shared in that ratio; narrower, the columns stop at their minimums and then the table scrolls sideways.
const COLUMNS =
  "grid grid-cols-[minmax(224px,332fr)_minmax(140px,176fr)_minmax(110px,160fr)_minmax(100px,144fr)_minmax(90px,120fr)_minmax(64px,140fr)] min-w-[728px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = "py-3 px-2 text-xs font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";
const CELL = "min-w-0 px-2 py-4";

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

const fmtDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Merch stock, video length or collectible rarity — whatever matters for that type.
function productDetail(p: TeamShopProduct) {
  if (p.type === "Merch") return p.stock ? `${p.stock} in stock` : <span className="text-[#ff6666]">Out of stock</span>;
  if (p.type === "Video") return p.duration ? fmtDuration(p.duration) : "—";
  return p.rarity ?? "—";
}

// Figma "Team Shop": the merch, highlight videos and digital collectibles a team sells, per team.
export default function TeamShopPage() {
  const { productsFor, removeProduct, setStatus } = useTeamShop();
  const [teamId, setTeamId] = useState(TEAMS[0].id);
  const [tab, setTab] = useState<Tab>("All");
  const [status, setStatusFilter] = useState<"" | ProductStatus>("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // Shared store, so items added from Media and Digital Collectibles show up here too.
  const products = productsFor(teamId);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const type = TAB_TYPE[tab];
    return products.filter(
      (p) =>
        (!type || p.type === type) &&
        (!status || p.status === status) &&
        (!q || [p.name, p.game ?? "", PRODUCT_TYPE_LABEL[p.type]].some((v) => v.toLowerCase().includes(q)))
    );
  }, [products, tab, status, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, filtered.length);

  const count = (type?: ProductType) => products.filter((p) => !type || p.type === type).length;
  const stats = [
    { label: "Total products", value: String(count()), caption: "This team" },
    { label: "Merch & apparel", value: String(count("Merch")), caption: "Shirts, hoodies, jerseys" },
    { label: "Videos", value: String(count("Video")), caption: "Game highlights" },
    { label: "Collectibles", value: String(count("Collectible")), caption: "Digital cards" },
  ];

  const remove = (p: TeamShopProduct) => {
    removeProduct(teamId, p.id);
    toast.success(`${p.name} removed`);
  };

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Team Shop"
        description="Manage the merch, videos and digital collectibles your team sells. Add items from Media and Digital Collectibles with Add to Store."
        // Figma: the 809px text block and the team switcher 16px apart, the switcher at the top of the 116px block.
        className="lg:min-h-[94px] gap-4 sm:items-start"
        descriptionClassName="max-w-none"
        actions={
          <TeamSwitcher
            teams={TEAMS}
            value={teamId}
            onChange={(id) => {
              setTeamId(id);
              setPage(1);
            }}
            className="self-start shrink-0"
          />
        }
      />

      <StatGrid className="grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-10 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} tall />
        ))}
      </StatGrid>

      <section className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
        <Tabs
          tabs={TABS}
          active={tab}
          onChange={(t) => {
            setTab(t);
            setPage(1);
          }}
          counts={{
            All: count(),
            "Merch & apparel": count("Merch"),
            Videos: count("Video"),
            "Digital collectibles": count("Collectible"),
          }}
          size="panel"
        />

        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <SearchInput
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search products"
            aria-label="Search products"
            className="md:flex-1 min-w-0"
          />
          <FilterDropdown
            label="All statuses"
            variant="glass"
            options={STATUS_OPTIONS}
            value={status}
            clearable={false}
            align="right"
            onChange={(v) => {
              setStatusFilter(v as "" | ProductStatus);
              setPage(1);
            }}
            className="self-start md:self-auto"
          />
        </div>

        <div className="flex flex-col">
          <div className="overflow-x-auto" data-stack="wide">
            <div className={COLUMNS} data-table>
              <div data-head className={cn("col-span-full grid grid-cols-subgrid bg-[#ffffff14]", RULE)}>
                <span className={cn(HEAD, "pl-4")}>Product</span>
                <span className={HEAD}>Type</span>
                <span className={HEAD}>Price</span>
                <span className={HEAD}>Details</span>
                <span className={HEAD}>Status</span>
                <span className={cn(HEAD, "pr-4 text-right")}>Actions</span>
              </div>

              {rows.length === 0 ? (
                <p className="col-span-full py-12 text-center text-sm text-white/40">
                  {products.length === 0
                    ? "No products yet. Add items from Media and Digital Collectibles with Add to Store."
                    : "No products match your search."}
                </p>
              ) : (
                rows.map((p) => {
                  const chip = STATUS_CHIP[p.status];
                  return (
                    <div key={p.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center bg-[#ffffff0a]", RULE)}>
                      {/* PRODUCT */}
                      <div data-main className={cn(CELL, "pl-4 flex items-center gap-3")}>
                        <span
                          className={cn("relative size-12 shrink-0 rounded-[8px] overflow-hidden", p.type === "Merch" && "bg-white")}
                        >
                          <Image
                            src={p.image}
                            alt=""
                            fill
                            sizes="48px"
                            // Newly added products use a local blob: preview until uploads go to the API.
                            unoptimized={p.image.startsWith("blob:")}
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex flex-col gap-1">
                          <span className="text-base font-semibold leading-6 text-white truncate">{p.name}</span>
                          <span className="text-xs leading-[19px] text-[#ffffff99] truncate">
                            {p.type === "Merch" ? (p.sizes?.join(", ") ?? "") : (p.game ?? "")}
                          </span>
                        </span>
                      </div>
                      {/* TYPE */}
                      <div data-label="Type" className={cn(CELL, "flex")}>
                        <StatusPill label={PRODUCT_TYPE_LABEL[p.type]} color={TYPE_CHIP[p.type]} textClassName="text-white" />
                      </div>
                      {/* PRICE */}
                      <div data-label="Price" className={cn(CELL, "flex flex-col gap-1")}>
                        <span className="text-sm leading-5 text-white whitespace-nowrap">{formatMoney(p.price)}</span>
                        <span className="flex items-start gap-1 text-xs leading-[19px] text-[#ffffff99] whitespace-nowrap">
                          <Image src="/icons/icon-dime-18.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
                          <span>
                            {p.dimes.toLocaleString("en-US")}
                            <span className="sr-only"> Dimes</span>
                          </span>
                        </span>
                      </div>
                      {/* DETAILS */}
                      <div data-label="Details" className={cn(CELL, "text-sm leading-5 text-white whitespace-nowrap truncate")}>{productDetail(p)}</div>
                      {/* STATUS */}
                      <div data-label="Status" className={cn(CELL, "flex")}>
                        <StatusPill label={p.status} color={chip.color} textClassName={chip.text} />
                      </div>
                      {/* ACTIONS */}
                      <div data-menu className={cn(CELL, "pr-4 flex justify-end")}>
                        <RowActionsMenu
                          ariaLabel={`Actions for ${p.name}`}
                          // Figma's Team Shop "Row actions": no bottom rule, and a hover (or the open menu) lights the
                          // border white.
                          className="shadow-none cursor-pointer hover:bg-[#ffffff1f] hover:border-white aria-expanded:bg-[#ffffff1f] aria-expanded:border-white"
                          items={[
                            // Editing needs the product API; status and delete work on the sample list.
                            { label: "Edit product", icon: menuIcon("edit"), onSelect: () => toast("Coming soon.") },
                            p.status === "Active"
                              ? { label: "Move to draft", icon: menuIcon("archive"), onSelect: () => setStatus(teamId, p.id, "Draft") }
                              : { label: "Publish", icon: menuIcon("eye"), onSelect: () => setStatus(teamId, p.id, "Active") },
                            { label: "Delete product", icon: menuIcon("trash"), onSelect: () => remove(p), variant: "destructive" },
                          ]}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {filtered.length > 0 && (
            <Pagination
              page={currentPage}
              pageCount={pageCount}
              onChange={setPage}
              summary={`Showing ${from} to ${to} of ${filtered.length} products`}
              className="px-2"
            />
          )}
        </div>
      </section>
    </div>
  );
}
