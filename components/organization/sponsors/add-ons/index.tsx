"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import BackLink from "@/components/common/back-link";
import Button from "@/components/common/button";
import PageHeading from "@/components/common/page-heading";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { BODY, HeadCell, RULE, SUB, TITLE } from "@/components/common/table-cells";
import Tabs from "@/components/common/tabs";
import {
  ADD_ON_STATUSES,
  ADD_ON_STATUS_FILL,
  SAMPLE_ADD_ONS,
  type AddOn,
  type AddOnStatus,
} from "@/components/organization/sponsors/add-ons/data";
import { cn } from "@/utils/cn";
import { formatMoney, plural } from "@/utils/helper";
import { routes } from "@/utils/routes";

const PAGE_SIZE = 10;
const TABS = ["All Options", "Active", "Inactive"] as const;
type Tab = (typeof TABS)[number];

// Figma's columns (1492:16241): 448 / 112 / 144 / 136 / 136 / 96 = the card's 1072. The first takes any extra width.
const COLUMNS = "grid grid-cols-[minmax(448px,1fr)_112px_144px_136px_136px_96px] @max-[1072px]:grid-cols-[minmax(0,448fr)_minmax(min-content,112fr)_minmax(min-content,144fr)_minmax(min-content,136fr)_minmax(min-content,136fr)_minmax(min-content,96fr)]";

// Adding, editing, deleting and reordering add-ons need an add-ons API, which doesn't exist yet.
const comingSoon = () => toast("Coming soon.");

const MENU_ICON = (src: string) => <Image src={src} alt="" width={18} height={18} className="size-[18px]" />;

// Add-ons (Figma 16.6–16.6c): the items sponsors can add to a package, with their price, status and order. Sample
// data until the backend has add-ons the organisation can manage; a status change is kept on the page only.
export default function AddOnsPage() {
  const [addOns, setAddOns] = useState<AddOn[]>(SAMPLE_ADD_ONS);
  const [tab, setTab] = useState<Tab>("All Options");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const setStatus = (id: string, status: AddOnStatus) =>
    setAddOns((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return addOns.filter(
      (a) =>
        (tab === "All Options" || a.status === tab) &&
        (!q || [a.name, a.description].some((v) => v.toLowerCase().includes(q)))
    );
  }, [addOns, tab, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, filtered.length);

  const active = addOns.filter((a) => a.status === "Active");
  const share = (n: number) => (addOns.length ? `${((n / addOns.length) * 100).toFixed(1)}%` : "0%");
  const average = active.length ? active.reduce((sum, a) => sum + a.price, 0) / active.length : 0;
  const stats: Stat[] = [
    { label: "Total Package Options", value: String(addOns.length), caption: "All time" },
    { label: "Active Options", value: String(active.length), caption: `${share(active.length)} of total` },
    {
      label: "Inactive Options",
      value: String(addOns.length - active.length),
      caption: `${share(addOns.length - active.length)} of all options`,
    },
    { label: "Average Price", value: formatMoney(Number(average.toFixed(2))), caption: "Across all active options" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <BackLink href={routes.ui.sponsors} label="Back to Sponsors" />

      <PageHeading
        title="Add-ons"
        description="Add individual sponsorship items to be included in your packages."
        // Figma keeps the heading block 94px tall, the text and the button centred in it.
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={<Button variant="cta" label="Add Add-On" className="shrink-0" onClick={comingSoon} />}
      />

      <StatGrid className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-10">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} tall plainZero />
        ))}
      </StatGrid>

      <section className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0">
        <Tabs
          tabs={TABS}
          active={tab}
          size="panel"
          onChange={(t) => {
            setTab(t);
            setPage(1);
          }}
        />

        <div className="flex max-sm:flex-wrap items-center gap-6 max-sm:gap-4">
          <SearchInput
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            aria-label="Search add-ons"
          />
          <Button
            variant="glass"
            label="Filters"
            icon={<Image src="/icons/icon-filter.svg" alt="" width={24} height={24} className="size-6" />}
            className="shrink-0"
            onClick={comingSoon}
          />
        </div>

        <div className="flex flex-col">
          <div className="overflow-x-auto" data-stack="wide">
            <div className={COLUMNS} data-table>
              <HeadCell className="pl-4">Add-On Items</HeadCell>
              <HeadCell className="justify-end pr-8">Price</HeadCell>
              <HeadCell>Status</HeadCell>
              <HeadCell>Display Order</HeadCell>
              <HeadCell>Used In</HeadCell>
              <HeadCell className="justify-end pr-4">Actions</HeadCell>

              {rows.length === 0 ? (
                <p className="col-span-full py-12 text-center text-sm text-white/40">
                  {query ? "No add-ons match your search." : "No add-ons yet."}
                </p>
              ) : (
                rows.map((a) => (
                  <div key={a.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
                    <div data-main className="min-w-0 pl-4 pr-2 flex items-center gap-3">
                      <Button
                        variant="text"
                        size="icon"
                        aria-label={`Move ${a.name}`}
                        onClick={comingSoon}
                        className="size-6 shrink-0 rounded-none cursor-grab"
                        icon={<Image src="/icons/icon-drag-24.svg" alt="" width={24} height={24} />}
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-1 break-words">
                        <p className={TITLE}>{a.name}</p>
                        <p className={SUB}>{a.description}</p>
                      </div>
                    </div>

                    <p data-label="Price" className={cn(BODY, "pl-2 pr-8 text-right")}>{formatMoney(a.price)}</p>

                    <div data-label="Status" className="px-2 flex">
                      <RowActionsMenu
                        ariaLabel={`Status of ${a.name}: ${a.status}`}
                        align="start"
                        // Figma 16.6c: open, the pill gains a 1px white border and grows to 77×28 (the label 1px further in),
                        // and the menu sits 8.5px under it.
                        offset={8.5}
                        className={cn(
                          "size-auto h-[26px] px-2 py-1 gap-1 rounded-[70px] border-0 shadow-none hover:opacity-90",
                          "aria-expanded:h-7 aria-expanded:border aria-expanded:border-white",
                          ADD_ON_STATUS_FILL[a.status],
                          // The trigger's own hover fill, replaced by the pill's colour.
                          a.status === "Active" ? "hover:bg-success" : "hover:bg-[#a8a8a8]"
                        )}
                        trigger={
                          <>
                            <span className="text-xs font-medium leading-4 text-midnight-navy whitespace-nowrap">{a.status}</span>
                            <Image src="/icons/icon-chevron-down-navy-18.svg" alt="" width={18} height={18} className="size-[18px]" />
                          </>
                        }
                        items={ADD_ON_STATUSES.map((status) => ({
                          label: status,
                          selected: status === a.status,
                          onSelect: () => setStatus(a.id, status),
                        }))}
                      />
                    </div>

                    <div data-label="Display order" className="px-2 flex">
                      <span className="size-10 rounded-[8px] bg-[#ffffff1f] flex items-center justify-center text-base font-medium leading-6 text-white">
                        {a.displayOrder}
                      </span>
                    </div>

                    <p data-label="Used in" className={cn(BODY, "px-2")}>{plural(a.packages, "package")}</p>

                    <div data-menu className="pl-2 pr-4 flex justify-end">
                      <RowActionsMenu
                        ariaLabel={`Actions for ${a.name}`}
                        // Figma 16.6b: the open menu's button turns to a 12% fill with a white border.
                        className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
                        items={[
                          { label: "Edit Add-On", icon: MENU_ICON("/icons/menu/edit.svg"), onSelect: comingSoon },
                          {
                            label: "Delete Add-On",
                            icon: MENU_ICON("/icons/menu/trash.svg"),
                            variant: "destructive",
                            onSelect: comingSoon,
                          },
                        ]}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <Pagination
            page={currentPage}
            pageCount={pageCount}
            onChange={setPage}
            summary={`Showing ${from} to ${to} of ${plural(filtered.length, "add-on")}`}
          />
        </div>
      </section>

      <section className="rounded-[8px] p-6 flex flex-col sm:flex-row sm:items-center gap-4 isolate bg-surface-06 text-white">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase">About add-on options</h3>
          <p className="text-sm leading-5">Add-on options that sponsors can include with their sponsorship packages.</p>
          <p className="text-sm leading-5 text-white/70">Set competitive pricing and clear descriptions to maximize value.</p>
        </div>
        <Button variant="glass" label="Learn More" className="shrink-0 self-start sm:self-auto px-6" onClick={comingSoon} />
      </section>
    </div>
  );
}
