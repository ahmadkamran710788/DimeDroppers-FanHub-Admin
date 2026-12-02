"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import Tooltip from "@/components/common/tooltip";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { STATE_OPTIONS } from "@/components/sponsor/profile/data";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { ASSOCIATION_TONE } from "@/components/sponsor/affiliate-program/data";
import {
  EMPTY,
  PANEL,
  PANEL_TITLE,
  SELECT,
  SMALL_OUTLINE,
  SMALL_PRIMARY,
} from "@/components/sponsor/affiliate-program/styles";
import type {
  DirectoryItem,
  MerchantLocationList,
  MerchantOrganizationRow,
  Paged,
} from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;
const ANYWHERE = "";
const RADIUS_OPTIONS = [10, 25, 50, 100, 250].map((miles) => ({ value: String(miles), label: `Within ${miles} miles` }));

interface FindOrganizationsProps {
  refreshKey: number;
  // An organization was added or asked, so My organizations loads again.
  onChanged: () => void;
}

// The schools and teams that take part, to add (auto-accept) or ask (approval needed); near one of the
// merchant's stores when one is picked (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3.1–3.2).
export default function FindOrganizations({ refreshKey, onChanged }: FindOrganizationsProps) {
  const { readOnly } = useAffiliateProgram();
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [storeId, setStoreId] = useState(ANYWHERE);
  const [radius, setRadius] = useState("25");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  // The merchant's stores with a map pin, for "near my store".
  const stores = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, { page: 1, limit: 100 });
  const pinned = (stores.view?.items ?? []).filter((s) => s.latitude !== null && s.longitude !== null);
  const store = pinned.find((s) => s.id === storeId);

  const list = useAffiliateGet<Paged<DirectoryItem>>(routes.api.merchantOrganizations, {
    page,
    limit: PAGE_SIZE,
    search: query || undefined,
    state: state || undefined,
    latitude: store?.latitude ?? undefined,
    longitude: store?.longitude ?? undefined,
    radiusMiles: store ? Number(radius) : undefined,
  });
  const { reload } = list;
  const [asking, setAsking] = useState<string | null>(null);

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  async function ask(item: DirectoryItem) {
    setAsking(item.schoolId);
    const r = await sponsorRequest<MerchantOrganizationRow>("POST", routes.api.merchantAssociations, {
      body: { schoolId: item.schoolId },
    });
    setAsking(null);
    if (!r.view) {
      toast.error(r.message ?? "Couldn't add the organization, please try again.");
      reload();
      return;
    }
    toast.success(
      r.view.status === "ACTIVE"
        ? `${item.name ?? "Organization"} added`
        : `Request sent to ${item.name ?? "the organization"}`
    );
    reload();
    onChanged();
  }

  const view = list.view;
  return (
    <section aria-label="Find organizations" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>Find organizations</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Schools and teams taking part in the Affiliate Program. Some add you at once; others approve each merchant.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SearchInput
          variant="dark"
          value={search}
          onChange={(e) => filter(setSearch)(e.target.value)}
          placeholder="School name or city"
          aria-label="Search organizations"
          className="self-end"
        />
        <Select
          label="State"
          name="affiliate-directory-state"
          value={state}
          onChange={(e) => filter(setState)(e.target.value)}
          options={[{ value: "", label: "All states" }, ...STATE_OPTIONS]}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
        <Select
          label="Near store"
          name="affiliate-directory-store"
          value={storeId}
          onChange={(e) => filter(setStoreId)(e.target.value)}
          options={[
            { value: ANYWHERE, label: "Near any store" },
            ...pinned.map((s) => ({ value: s.id, label: `Near ${s.name || s.city || "store"}` })),
          ]}
          disabled={pinned.length === 0}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
        <Select
          label="Distance"
          name="affiliate-directory-radius"
          value={radius}
          onChange={(e) => filter(setRadius)(e.target.value)}
          options={RADIUS_OPTIONS}
          disabled={!store}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the organizations: ${list.error}`} onRetry={reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {store
            ? `No organizations taking part within ${radius} miles of this store.`
            : "No organizations match. Schools appear here once they join the Affiliate Program."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((item) => {
            const action = item.approvalMode === "AUTO_ACCEPT" ? "Add" : "Request";
            const place = [item.city, item.state].filter(Boolean).join(", ");
            return (
              <div
                key={item.schoolId}
                className="flex flex-wrap items-center gap-3.5 px-4 py-3 rounded-[12px] border border-[#262626] bg-[#0b0b0b]"
              >
                <LogoMark logoUrl={item.logoUrl} name={item.name} />
                <div className="flex-[1_1_240px] min-w-0">
                  <div className="text-[16px] font-semibold">{item.name ?? "Organization"}</div>
                  <div className="text-sm text-[#a8a8a8]">
                    {[place, item.distanceMiles !== null ? `${item.distanceMiles} mi` : null, item.approvalModeLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                {item.association && (
                  <StatusBadge label={item.association.statusLabel} tone={ASSOCIATION_TONE[item.association.status]} />
                )}
                {!readOnly &&
                  (item.canRequest ? (
                    <Button
                      label={asking === item.schoolId ? "Saving…" : action}
                      onClick={() => ask(item)}
                      disabled={asking !== null}
                      className={action === "Add" ? SMALL_PRIMARY : SMALL_OUTLINE}
                    />
                  ) : (
                    // A link that is already open says so with its badge; otherwise say why it can't be asked.
                    item.unavailableReason &&
                    (!item.association || item.association.status === "DECLINED") && (
                      <Tooltip label={item.unavailableReason} side="top">
                        <span className="text-[13px] text-[#8a8a8a] underline decoration-dotted cursor-help">
                          Unavailable
                        </span>
                      </Tooltip>
                    )
                  ))}
              </div>
            );
          })}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
