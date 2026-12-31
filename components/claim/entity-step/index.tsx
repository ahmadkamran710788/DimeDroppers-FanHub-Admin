"use client";

import { useEffect, useState } from "react";
import { Search, ChevronLeft } from "lucide-react";

import Input from "@/components/common/input";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import OrgMonogram from "@/components/sponsor/find-organizations/org-monogram";
import { cn } from "@/utils/cn";
import type { ClaimEntity } from "../data";

interface EntityStepProps {
  // Field label and search box copy — "Organization" / "District", etc.
  label: string;
  placeholder: string;
  subtitle: string;
  emptyText: string;
  errorText: string;
  // The kind's own search (organization or district). Same signature either way.
  search: (query: string, signal?: AbortSignal) => Promise<ClaimEntity[]>;
  // Called with the row whose Claim button was pressed; the wizard moves to the email step.
  onClaim: (entity: ClaimEntity) => void;
  // Back to the type step (Organization vs District).
  onBack: () => void;
}

const LABEL = "text-white font-medium";
const FIELD = "bg-[#eef2fb] border-[#d6deef] rounded-[10px]";

// Step 1 — find your organization / district. The search box queries the kind's search API (debounced,
// cached by that function); each row has a Claim button that advances the wizard.
export default function EntityStep({
  label,
  placeholder,
  subtitle,
  emptyText,
  errorText,
  search,
  onClaim,
  onBack,
}: EntityStepProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [entities, setEntities] = useState<ClaimEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Debounce typing so a request fires once the user pauses, not on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  // Fetch results for the current (debounced) query; an AbortController drops a superseded request.
  // Cached queries resolve instantly, so the loader barely flashes when re-typing or backspacing.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);

    search(debouncedQuery, controller.signal)
      .then((results) => {
        setEntities(results);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return; // Superseded by a newer query — ignore.
        setEntities([]);
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, search]);

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <Button
          variant="text"
          size="sm"
          label="Back"
          icon={<ChevronLeft className="h-4 w-4" />}
          onClick={onBack}
          className="w-fit gap-1 px-0 text-white/60 hover:text-white"
        />
        <p className="text-sm font-medium text-white/50">Step 1 of 2</p>
        <h1 className="font-display font-black text-[40px] uppercase leading-none text-white">Claim your hub</h1>
        <p className="text-[#a1a1aa]">{subtitle}</p>
      </div>

      <Input
        label={label}
        name="entitySearch"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        icon={<Search className="h-5 w-5" />}
        labelClassName={LABEL}
        inputClassName={FIELD}
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <p className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/55">
          {errorText}
        </p>
      ) : entities.length === 0 ? (
        <p className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/55">
          {emptyText}
        </p>
      ) : (
        <ul className="flex max-h-[340px] flex-col gap-2 overflow-y-auto">
          {entities.map((entity) => (
            <li
              key={entity.id}
              className={cn(
                "flex max-sm:flex-wrap items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] px-4 max-sm:px-3 py-3",
                entity.isClaimed && "opacity-60"
              )}
            >
              {/* On phones the name has the row to itself, the button under it. */}
              <div className="flex min-w-0 max-sm:basis-full items-center gap-3">
                <OrgMonogram logoUrl={entity.logoUrl} name={entity.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-white max-sm:wrap-break-word sm:truncate">{entity.name}</p>
                  {entity.location && <p className="text-sm text-white/55 sm:truncate">{entity.location}</p>}
                </div>
              </div>
              {/* An already-claimed organization can't be claimed again — shown as taken, button disabled. */}
              {entity.isClaimed ? (
                <span className="shrink-0 max-sm:ml-auto rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 max-sm:px-2 max-sm:py-0.5 text-xs font-medium text-white/55">
                  Claimed
                </span>
              ) : (
                <Button size="sm" variant="primary" label="Claim" onClick={() => onClaim(entity)} className="shrink-0 max-sm:ml-auto px-4" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
