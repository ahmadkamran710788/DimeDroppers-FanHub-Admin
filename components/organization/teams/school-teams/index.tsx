"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import FiltersPopover from "@/components/common/filters-popover";
import GenericTable, { type Column } from "@/components/common/generic-table";
import MaskIcon from "@/components/common/mask-icon";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import DeleteTeamModal from "@/components/organization/teams/delete-team-modal";
import TeamCrest from "@/components/organization/teams/team-crest";
import { sportRowIcon, sportTabIcon } from "@/components/organization/teams/sport-icons";
import { headCoachNames, teamSeason, type Department, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import { routes } from "@/utils/routes";

const PAGE_SIZE = 10;
const ALL = "all";

// One table row: a team with the sport it belongs to.
interface TeamRow {
  team: DepartmentTeam;
  sport: Department;
}

interface Filters {
  gender: string;
  level: string;
  season: string;
  status: string;
}

const NO_FILTERS: Filters = { gender: "", level: "", season: "", status: "" };

const GENDERS = ["Boys", "Girls", "Coed"];

// Figma: the popover's field labels are white Inter Medium 16/24.
const FILTER_LABEL = "text-white leading-6";

// Every team is active until the API returns a team status.
const STATUS = "Active";

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={16} height={16} className="size-4" />;

// Cells read Small Body, Inter Regular 14/20 (the Sport / Level / Head coach / Athletes columns of Figma's table).
const Cell = ({ children }: { children: ReactNode }) => <span className="min-w-0 text-sm leading-5 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{children}</span>;

function matches(row: TeamRow, query: string, filters: Filters, schoolSeason?: string | null) {
  const { team, sport } = row;
  if (filters.gender && team.gender !== filters.gender) return false;
  if (filters.level && team.level !== filters.level) return false;
  if (filters.season && teamSeason(team, schoolSeason) !== filters.season) return false;
  if (filters.status && filters.status !== STATUS) return false;
  if (!query) return true;
  return [team.name, sport.name, team.level ?? "", team.gender ?? "", headCoachNames(team) ?? ""].some((v) =>
    v.toLowerCase().includes(query)
  );
}

interface SchoolTeamsProps {
  departments: Department[];
  loading: boolean;
  onEditTeam: (team: DepartmentTeam, sport: Department) => void;
  onRenameSport: (sport: Department) => void;
  // After a team is deleted, so the list and the stat tiles refetch.
  onTeamDeleted: () => void;
}

// Figma "3.1 Teams": sport tabs, search + Filters, the teams table and its "Showing x to y" bar. Opening a row
// shows the team; its menu edits, duplicates or deletes it.
export default function SchoolTeams({ departments, loading, onEditTeam, onRenameSport, onTeamDeleted }: SchoolTeamsProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [tab, setTab] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  // What the table shows, and the choices in the open popover until "Show n teams".
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<DepartmentTeam | null>(null);
  const schoolSeason = savedSchool?.season;

  const rows = useMemo(
    () => departments.flatMap((sport) => sport.teams.map((team) => ({ team, sport }))),
    [departments]
  );
  const sport = departments.find((d) => d.id === tab) ?? null;
  const levels = useMemo(
    () => [...new Set(rows.map((r) => r.team.level).filter((l): l is string => !!l))].sort(),
    [rows]
  );
  // The teams' own seasons (the school's on a server without them), for the Season filter.
  const seasons = useMemo(
    () => [...new Set(rows.map((r) => teamSeason(r.team, schoolSeason)).filter((v): v is string => !!v))].sort(),
    [rows, schoolSeason]
  );

  const q = query.trim().toLowerCase();
  const inTab = sport ? rows.filter((r) => r.sport.id === sport.id) : rows;
  const shown = inTab.filter((r) => matches(r, q, filters, schoolSeason));
  const draftCount = inTab.filter((r) => matches(r, q, draft, schoolSeason)).length;

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageRows = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = shown.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, shown.length);

  // "Twin Lakes Tigers · Winter 2026": the school's team name (its name if it has none), then the team's season.
  const schoolName = savedSchool?.teamName || savedSchool?.name;
  const subtitleOf = (team: DepartmentTeam) => [schoolName, teamSeason(team, schoolSeason)].filter(Boolean).join(" · ");
  const activeFilters = Object.values(filters).filter(Boolean).length;

  const setDraftField = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  const columns: Column<TeamRow>[] = [
    {
      header: "Team",
      // Figma's columns add up to 1076px in a 1072px table, so Team takes what is left (348px at 1440).
      cls: "flex-1 min-w-[240px] pl-4 pr-2",
      cell: ({ team }) => {
        const subtitle = subtitleOf(team);
        return (
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <TeamCrest logoUrl={team.logoUrl} />
            {/* Figma: the name Inter Medium 16/24, the line under it Captions 14/19 at 70%. Figma's 79px row draws its
                rule inside the 16px padding, so the text runs 1px into it here. */}
            <div className="flex-1 min-w-0 -mb-px flex flex-col gap-1 text-white">
              <span className="text-base font-medium leading-6 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{team.name}</span>
              {subtitle && <span className="text-sm leading-[19px] opacity-70 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{subtitle}</span>}
            </div>
          </div>
        );
      },
    },
    {
      header: "Sport",
      cls: "w-36 shrink-0",
      cell: ({ sport }) => (
        <span className="flex min-w-0 items-center gap-1">
          <Image src={sportRowIcon(sport.name)} alt="" width={24} height={24} className="size-6 shrink-0" />
          <Cell>{sport.name}</Cell>
        </span>
      ),
    },
    { header: "Level", cls: "w-32 shrink-0", cell: ({ team }) => <Cell>{team.level ?? "—"}</Cell> },
    {
      header: "Head coach",
      cls: "w-38 shrink-0",
      cell: ({ team }) => <Cell>{headCoachNames(team) || "—"}</Cell>,
    },
    // Figma: right-aligned, 24px short of the Status column.
    {
      header: "Athletes",
      cls: "w-24 shrink-0 justify-end pl-2 pr-6",
      cell: ({ team }) => <Cell>{team.athleteCount ?? "—"}</Cell>,
    },
    {
      header: "Status",
      cls: "w-26 shrink-0",
      // Figma's pill label here is Caption Button, Inter Medium 14/16.
      cell: () => <StatusPill label={STATUS} color="bg-success" className="shadow-[inset_0px_-1px_0px_0px_#ffffff33]" textClassName="text-sm leading-4" />,
    },
    {
      header: "Actions",
      cls: "w-25 shrink-0 justify-end pl-2 pr-4",
      cell: (row) => (
        // The row opens the team; its menu (and the menu's portalled items) must not.
        <div onClick={(e) => e.stopPropagation()}>
          <RowActionsMenu
            ariaLabel={`Actions for ${row.team.name}`}
            items={[
              { label: "Edit Team", icon: menuIcon("edit"), onSelect: () => onEditTeam(row.team, row.sport) },
              { label: "Duplicate Team", icon: menuIcon("copy"), onSelect: () => router.push(routes.ui.duplicateTeam(row.team.id)) },
              { label: "Delete Team", icon: menuIcon("trash"), onSelect: () => setDeleting(row.team), variant: "destructive" },
            ]}
          />
        </div>
      ),
    },
  ];

  const tabs = [ALL, ...departments.map((d) => d.id)];

  return (
    <>
      <div className={cn("relative", sport && "max-lg:pr-10")}>
        <Tabs
          scroll
          tabs={tabs}
          active={tab}
          onChange={(t) => {
            setTab(t);
            setPage(1);
          }}
          labels={Object.fromEntries([[ALL, "All teams"], ...departments.map((d) => [d.id, d.name])])}
          counts={Object.fromEntries([[ALL, rows.length], ...departments.map((d) => [d.id, d.teams.length])])}
          // Figma's 24px icons in the tab's text colour: #a8a8a8 when closed, white when open or hovered.
          icons={Object.fromEntries([
            [ALL, <MaskIcon key={ALL} src="/icons/icon-grid-20.svg" className="size-6" />],
            ...departments.map((d) => [d.id, <MaskIcon key={d.id} src={sportTabIcon(d.name)} className="size-6" />]),
          ])}
          // Figma's "Tab item": a 24px label 6px under the bar's top, 12px above the underline; closed tabs are #a8a8a8.
          size="panel"
        />
        {/* Not in the design: an open sport can be renamed from here. */}
        {sport && (
          <div className="absolute right-0 top-0">
            <RowActionsMenu
              ariaLabel={`Actions for ${sport.name}`}
              className="size-8"
              items={[{ label: "Rename activity", icon: menuIcon("edit"), onSelect: () => onRenameSport(sport) }]}
            />
          </div>
        )}
      </div>

      <div className="flex max-sm:flex-wrap items-start gap-4 sm:gap-6">
        <SearchInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label="Search teams"
        />
        <FiltersPopover
          activeCount={activeFilters}
          onClear={() => setDraft(NO_FILTERS)}
          onCancel={() => setDraft(filters)}
          // Figma 3.3: "Show 7 Teams", and a white stroke on the trigger while the panel is open.
          applyLabel={`Show ${draftCount} ${draftCount === 1 ? "Team" : "Teams"}`}
          openStroke="white"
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
            label="Season"
            labelClassName={FILTER_LABEL}
            name="filter-season"
            value={draft.season}
            onChange={setDraftField("season")}
            options={[{ label: "All seasons", value: "" }, ...seasons.map((v) => ({ label: v, value: v }))]}
          />
          <Select
            label="Status"
            labelClassName={FILTER_LABEL}
            name="filter-status"
            value={draft.status}
            onChange={setDraftField("status")}
            options={[
              { label: "All statuses", value: "" },
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ]}
          />
        </FiltersPopover>
      </div>

      <div className="flex flex-col">
        <GenericTable
          stacked="wide"
          columns={columns}
          rows={pageRows}
          getKey={(r) => r.team.id}
          loading={loading}
          // Figma draws the header's rule inside its 40px cells.
          headerClassName="border-b-0"
          headerCellClassName="shadow-[inset_0px_-1px_0px_0px_#ffffff33]"
          empty={rows.length === 0 ? "No teams yet." : "No teams match your search."}
          onRowClick={(r) => router.push(routes.ui.teamDetails(r.team.id))}
        />
        {!loading && shown.length > 0 && (
          <Pagination
            page={current}
            pageCount={pageCount}
            onChange={setPage}
            summary={`Showing ${from} to ${to} of ${plural(shown.length, "team")}`}
            // Figma's summary is Captions, Inter Regular 14/19.
          />
        )}
      </div>

      <DeleteTeamModal team={deleting} onClose={() => setDeleting(null)} onDeleted={onTeamDeleted} />
    </>
  );
}
