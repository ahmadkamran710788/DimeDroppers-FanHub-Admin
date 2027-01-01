"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import GenericTable, { type Column } from "@/components/common/generic-table";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import MediaEmpty from "@/components/organization/media/media-empty";
import { PRODUCT_TYPE_LABEL, type ProductStatus, type ProductType, type TeamShopProduct } from "@/components/organization/team-shop/data";
import { useTeamShop } from "@/context/team-shop";
import { formatMoney } from "@/utils/helper";

const PAGE_SIZE = 8;

// Figma "Chip"s as on the Team Shop page, with Inter Medium 14/16 labels: the type on a 90% fill (radius 12), the
// status green with navy text or 12% white with 70% white text.
const TYPE_CHIP: Record<ProductType, string> = {
  Merch: "bg-[#4073ffe6]",
  Video: "bg-[#804de5e6]",
  Collectible: "bg-[#1a9999e6]",
};
const STATUS_CHIP: Record<ProductStatus, { color: string; text: string }> = {
  Active: { color: "bg-[#65c162]", text: "text-sm leading-4 text-[#0b1c2d]" },
  Draft: { color: "bg-[#ffffff1f]", text: "text-sm leading-4 text-[#ffffffb3]" },
};

const fmtDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
// A video's length, or a collectible's rarity.
const detailOf = (p: TeamShopProduct) => (p.type === "Video" ? (p.duration ? fmtDuration(p.duration) : "—") : (p.rarity ?? "—"));

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

// The header's label is its cell's only child: Figma's 70% white Medium 14/16 labels are set from the cell.
const HEADER_CELL = "shadow-[inset_0px_-1px_0px_0px_#ffffff33] [&>span]:text-[#ffffffb3]";

// Media › Shop Items (Figma 3.7e): the highlight videos and digital collectibles this team sells — its Team Shop
// products made from game content (merch stays on the Team Shop page). Product (what is left, 332 at 1072px), Type 176,
// Price 160 (right-aligned, 32px in), Details 144, Status 120, Actions 140, then "Showing x to y of n items".
export default function ShopItems({ teamId }: { teamId: string }) {
  const { productsFor, setStatus, removeProduct } = useTeamShop();
  const [page, setPage] = useState(1);
  const items = useMemo(() => productsFor(teamId).filter((p) => p.type !== "Merch"), [productsFor, teamId]);

  const columns = useMemo<Column<TeamShopProduct>[]>(
    () => [
      {
        header: "Product",
        cls: "flex-1 min-w-[200px] pl-4 pr-2",
        cell: (p) => (
          <div className="min-w-0 flex items-center gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-[8px]">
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
              <span className="text-sm leading-[19px] text-[#ffffff99] truncate">{p.game || "—"}</span>
            </span>
          </div>
        ),
      },
      {
        header: "Type",
        cls: "w-[176px] shrink-0",
        cell: (p) => (
          <StatusPill label={PRODUCT_TYPE_LABEL[p.type]} color={TYPE_CHIP[p.type]} className="rounded-[12px]" textClassName="text-sm leading-4 text-white" />
        ),
      },
      {
        header: "Price",
        cls: "w-[160px] shrink-0 justify-end pl-2 pr-8",
        cell: (p) => (
          <div className="flex flex-col items-end @max-[800px]:items-start gap-1 whitespace-nowrap">
            <span className="text-sm leading-5 text-white">{formatMoney(p.price)}</span>
            <span className="flex items-start gap-1 text-sm leading-[19px] text-[#ffffff99]">
              <Image src="/icons/icon-dime-18.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
              <span>
                {p.dimes.toLocaleString("en-US")}
                <span className="sr-only"> Dimes</span>
              </span>
            </span>
          </div>
        ),
      },
      { header: "Details", cls: "w-[144px] shrink-0", cell: (p) => <span className="text-sm leading-5 truncate">{detailOf(p)}</span> },
      {
        header: "Status",
        cls: "w-[120px] shrink-0",
        cell: (p) => <StatusPill label={p.status} color={STATUS_CHIP[p.status].color} textClassName={STATUS_CHIP[p.status].text} />,
      },
      {
        header: "Actions",
        cls: "w-[140px] shrink-0 justify-end pl-2 pr-4",
        cell: (p) => (
          <RowActionsMenu
            ariaLabel={`Actions for ${p.name}`}
            // Figma's shop "Row actions" has no bottom rule.
            className="shadow-none"
            items={[
              // The same actions as the Team Shop page: editing needs the product API.
              { label: "Edit product", icon: menuIcon("edit"), onSelect: () => toast("Coming soon.") },
              p.status === "Active"
                ? { label: "Move to draft", icon: menuIcon("archive"), onSelect: () => setStatus(teamId, p.id, "Draft") }
                : { label: "Publish", icon: menuIcon("eye"), onSelect: () => setStatus(teamId, p.id, "Active") },
              {
                label: "Delete product",
                icon: menuIcon("trash"),
                variant: "destructive",
                onSelect: () => {
                  removeProduct(teamId, p.id);
                  toast.success(`${p.name} removed`);
                },
              },
            ]}
          />
        ),
      },
    ],
    [removeProduct, setStatus, teamId]
  );

  if (items.length === 0) {
    return (
      <MediaEmpty
        title="No shop items yet"
        description="Videos and collectibles from this team's games show here once they're added to the Team Shop."
      />
    );
  }

  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, items.length);

  return (
    <div className="flex flex-col">
      <GenericTable
        stacked="wide"
        columns={columns}
        rows={visible}
        getKey={(p) => p.id}
        headerClassName="border-b-0"
        headerCellClassName={HEADER_CELL}
        // 80px rows with the bottom rule inside them, as Figma draws it: the 48px thumbnail 16px from the top.
        cellClassName="pb-[15px]"
        empty="No shop items yet."
      />
      <Pagination
        page={currentPage}
        pageCount={pageCount}
        onChange={setPage}
        summary={`Showing ${from} to ${to} of ${items.length} ${items.length === 1 ? "item" : "items"}`}
        // Figma's footer: 52px, the text (Regular 14/20) 16px in; page numbers Medium 14/16. The text is the bar's only
        // <span>.
        className="h-[52px] [&>span]:leading-5"
      />
    </div>
  );
}
