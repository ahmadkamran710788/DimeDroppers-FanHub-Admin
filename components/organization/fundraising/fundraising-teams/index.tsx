"use client";

import { Fragment, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ExpandToggle from "@/components/common/expand-toggle";
import FiltersPopover from "@/components/common/filters-popover";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import { BODY, FundraisingChip, HeadCell, RULE } from "@/components/organization/fundraising/campaign-cells";
import { campaignStatusLabel } from "@/components/organization/fundraising/campaign-status";
import TeamCampaigns from "@/components/organization/fundraising/team-campaigns";
import TeamCrest from "@/components/organization/teams/team-crest";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { headCoachNames, type Department, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { Campaign } from "@/utils/types/campaign";

const PAGE_SIZE = 10;

// Figma 1375:13252 at its 1072px table: Team 296 (the rest when wider), Sport 136, Level 120, Head coach 128,
// Athletes 88, Fundraising 112, Campaigns 112, Actions 80.
const COLUMNS = "grid grid-cols-[minmax(296px,1fr)_136px_120px_128px_88px_112px_112px_80px] @max-[1072px]:grid-cols-[minmax(0,260fr)_minmax(0,136fr)_minmax(0,104fr)_minmax(min-content,104fr)_minmax(min-content,80fr)_minmax(min-content,104fr)_minmax(min-content,112fr)_minmax(min-content,72fr)]";

const GENDERS = ["Boys", "Girls", "Coed"];
const FILTER_LABEL = "text-white leading-6";

interface Filters {
  gender: string;
  level: string;
  fundraising: string;
}

const NO_FILTERS: Filters = { gender: "", level: "", fundraising: "" };

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

interface TeamRow {
  team: DepartmentTeam;
  sport: Department;
  campaigns: Campaign[];
  // A campaign of the team is taking donations.
  active: boolean;
}

interface FundraisingTeamsProps {
  departments: Department[];
  campaignsByTeam: Record<string, Campaign[]>;
  loading: boolean;
}

// The Fundraising "Teams" tab (Figma 1375:13252, 1401:10464): search and Filters, then every team with its sport,
// level, fundraising status and campaign count; a team with campaigns opens them under its row.
export default function FundraisingTeams({ departments, campaignsByTeam, loading }: FundraisingTeamsProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const rows = useMemo<TeamRow[]>(
    () =>
      departments.flatMap((sport) =>
        sport.teams.map((team) => {
          const campaigns = campaignsByTeam[team.id] ?? [];
          return { team, sport, campaigns, active: campaigns.some((c) => campaignStatusLabel(c) === "Active") };
        })
      ),
    [departments, campaignsByTeam]
  );
  const levels = useMemo(() => [...new Set(rows.map((r) => r.team.level).filter((l): l is string => !!l))].sort(), [rows]);

  const matches = (r: TeamRow, f: Filters, q: string) =>
    (!f.gender || r.team.gender === f.gender) &&
    (!f.level || r.team.level === f.level) &&
    (!f.fundraising || (f.fundraising === "Active") === r.active) &&
    (!q || [r.team.name, r.sport.name, r.team.level ?? "", headCoachNames(r.team) ?? ""].some((v) => v.toLowerCase().includes(q)));

  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => matches(r, filters, q));
  const draftCount = rows.filter((r) => matches(r, draft, q)).length;

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageRows = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = shown.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, shown.length);

  const setDraftField = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  return (
    <>
      <div className="flex max-sm:flex-wrap items-start gap-6 max-sm:gap-4">
        <SearchInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label="Search teams"
          className="flex-1 min-w-0 max-sm:basis-full"
        />
        <FiltersPopover
          // Figma 1375:13252 draws this trigger as the 15% white input-base, 16px in (like the Fundraisers status
          // selector), not the 25% light-glass Secondary Button FiltersPopover uses elsewhere.
          className="[&>button]:bg-[#ffffff26] [&>button]:px-4 [&>button]:hover:bg-[#ffffff33]"
          activeCount={Object.values(filters).filter(Boolean).length}
          onOpen={() => setDraft(filters)}
          onClear={() => setDraft(NO_FILTERS)}
          onCancel={() => setDraft(filters)}
          applyLabel={`Show ${plural(draftCount, "team")}`}
          onApply={() => {
            setFilters(draft);
            setPage(1);
          }}
        >
          <Select
            label="Gender"
            labelClassName={FILTER_LABEL}
            name="filter-gender"
            value={draft.gender}
            onChange={setDraftField("gender")}
            options={[{ label: "All genders", value: "" }, ...GENDERS.map((g) => ({ label: g, value: g }))]}
          />
          <Select
            label="Level"
            labelClassName={FILTER_LABEL}
            name="filter-level"
            value={draft.level}
            onChange={setDraftField("level")}
            options={[{ label: "All levels", value: "" }, ...levels.map((l) => ({ label: l, value: l }))]}
          />
          <Select
            label="Fundraising"
            labelClassName={FILTER_LABEL}
            name="filter-fundraising"
            value={draft.fundraising}
            onChange={setDraftField("fundraising")}
            options={[
              { label: "All teams", value: "" },
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ]}
          />
        </FiltersPopover>
      </div>

      <div className="flex flex-col">
        <div className="overflow-x-auto" data-stack="wide">
          <div className={COLUMNS} data-table>
            <HeadCell className="pl-12">Team</HeadCell>
            <HeadCell>Sport</HeadCell>
            <HeadCell>Level</HeadCell>
            <HeadCell>Head coach</HeadCell>
            <HeadCell className="justify-end pr-4">Athletes</HeadCell>
            <HeadCell>Fundraising</HeadCell>
            <HeadCell>Campaigns</HeadCell>
            <HeadCell className="justify-end pr-4">Actions</HeadCell>

            {loading ? (
              <div className="col-span-full flex justify-center py-12">
                <Loader />
              </div>
            ) : pageRows.length === 0 ? (
              <p className="col-span-full py-12 text-center text-sm text-white/40">
                {rows.length === 0 ? "No teams yet." : "No teams match your search or filters."}
              </p>
            ) : (
              pageRows.map((r) => {
                const expanded = expandedId === r.team.id;
                const count = r.campaigns.length;
                return (
                  <Fragment key={r.team.id}>
                    <div data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
                      {/* TEAM: the toggle only when the team has campaigns; otherwise the name lines up after its space. */}
                      <div data-main className={cn("min-w-0 pr-2 flex items-center gap-2", count ? "pl-4" : "pl-12")}>
                        {count > 0 && (
                          <ExpandToggle
                            expanded={expanded}
                            onToggle={() => setExpandedId(expanded ? null : r.team.id)}
                            label={`${r.team.name} campaigns`}
                          />
                        )}
                        <TeamCrest logoUrl={r.team.logoUrl} />
                        <span className="min-w-0 text-base font-medium leading-6 text-white truncate">{r.team.name}</span>
                      </div>
                      {/* SPORT */}
                      <div data-label="Sport" className="min-w-0 px-2 flex items-center gap-1">
                        <Image src={sportRowIcon(r.sport.name)} alt="" width={24} height={24} className="size-6 shrink-0" />
                        <span className={cn(BODY, "truncate")}>{r.sport.name}</span>
                      </div>
                      {/* LEVEL */}
                      <div data-label="Level" className="min-w-0 px-2">
                        <p className={cn(BODY, "truncate")}>{r.team.level ?? "—"}</p>
                      </div>
                      {/* HEAD COACH and ATHLETES: the departments list's head coach and active roster count. */}
                      <div data-label="Head coach" className="min-w-0 px-2">
                        <p className={cn(BODY, "truncate")}>{headCoachNames(r.team) || "—"}</p>
                      </div>
                      <div data-label="Athletes" className="pl-2 pr-4 flex justify-end">
                        <p className={cn(BODY, "whitespace-nowrap")}>{r.team.athleteCount ?? "—"}</p>
                      </div>
                      {/* FUNDRAISING: Active while one of its campaigns takes donations. */}
                      <div data-label="Fundraising" className="px-2 flex">
                        <FundraisingChip active={r.active} />
                      </div>
                      {/* CAMPAIGNS */}
                      <div data-label="Campaigns" className="min-w-0 px-2">
                        <p className={cn(BODY, "whitespace-nowrap", !count && "opacity-50")}>
                          {count ? plural(count, "campaign") : "No campaigns"}
                        </p>
                      </div>
                      {/* ACTIONS */}
                      <div data-menu className="pl-2 pr-4 flex justify-end">
                        <RowActionsMenu
                          ariaLabel={`Actions for ${r.team.name}`}
                          // Figma 1401:11195: Create Campaign (plus) and View Campaigns (eye), which opens the team's
                          // campaigns under its row; a team with none has only Create Campaign.
                          items={[
                            {
                              label: "Create Campaign",
                              icon: menuIcon("plus"),
                              onSelect: () => router.push(routes.ui.createFundraisingCampaignFor(r.team.id)),
                            },
                            ...(count > 0
                              ? [{ label: "View Campaigns", icon: menuIcon("eye"), onSelect: () => setExpandedId(r.team.id) }]
                              : []),
                          ]}
                        />
                      </div>
                    </div>
                    {expanded && (
                      <div className="col-span-full">
                        <TeamCampaigns campaigns={r.campaigns} />
                      </div>
                    )}
                  </Fragment>
                );
              })
            )}
          </div>
        </div>
        {!loading && shown.length > 0 && (
          <Pagination
            page={current}
            pageCount={pageCount}
            onChange={setPage}
            // Figma's teams bar keeps the summary 16px in (the Pagination default).
            summary={`Showing ${from} to ${to} of ${plural(shown.length, "team")}`}
          />
        )}
      </div>
    </>
  );
}
