"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import FormPage, { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import Loader from "@/components/common/loader";
import SectionCard from "@/components/common/section-card";
import WizardFooter from "@/components/common/wizard-footer";
import CampaignFields from "@/components/organization/buy-tickets/campaign-fields";
import { gameChanges, inputFor, newRow, type TicketTypeRow, type TierField } from "@/components/organization/buy-tickets/campaign-tier";
import EventGamePicker, { type PickedEvent } from "@/components/organization/buy-tickets/event-game-picker";
import GamePicker, { type PickerGame } from "@/components/organization/buy-tickets/game-picker";
import { campaignNameSchema, campaignSchema } from "@/components/organization/buy-tickets/schema";
import TicketTable from "@/components/organization/buy-tickets/ticket-table";
import { useTicketCampaigns } from "@/components/organization/buy-tickets/use-ticket-campaigns";
import { orgKindOf, useAuth } from "@/context/auth";
import apiCall from "@/utils/api-call";
import { formatMoney } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { ScheduleGame, ScheduleGamesResponse } from "@/utils/types/schedule";
import type { TicketCampaign, TicketGamesPage } from "@/utils/types/tickets";
import { validateAndSetErrors } from "@/utils/validation";

const DAY_MS = 24 * 60 * 60 * 1000;
// A campaign has 1 to 20 tickets.
const MAX_TICKETS = 20;

const BACK = { href: routes.ui.buyTickets, label: "Back to Buy Tickets" };

// The real start: `start` is the local wall-clock time with a "Z", `utcTime` the true UTC instant.
const realStart = (e: { start: string; utcTime?: string | null }) => new Date(e.utcTime || e.start).getTime();
const byStart = (a: PickerGame, b: PickerGame) => realStart(a) - realStart(b);

// The opponent is the side that is not this school.
const toPickerGame = (e: ScheduleGame, schoolId: string): PickerGame => ({
  id: e.id,
  title: e.title,
  opponent: (e.home?.id === schoolId ? e.away?.name : e.home?.name) ?? null,
  start: e.start,
  utcTime: e.utcTime || e.start,
  sports: e.sports,
  level: e.level,
});

// A school's games to pick from: every upcoming game on its schedule, each marked with another active campaign it
// already sells through, plus (when editing) the campaign's own past games so they can still be detached.
function useSchoolGames(campaign: TicketCampaign | null, enabled: boolean) {
  const [upcoming, setUpcoming] = useState<PickerGame[]>([]);
  const [loading, setLoading] = useState(true);
  // "Now" when the games loaded, so "Ended" stays stable across renders.
  const [loadedAt, setLoadedAt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const now = new Date();
    Promise.all([
      // `from` is matched against `start`, which can be up to a day off the real time, so ask from a day earlier
      // and keep what is really upcoming below. Games only: the backend leaves out Practice / Travel / Other rows.
      apiCall<ScheduleGamesResponse>({
        endpoint: routes.api.listScheduleGames,
        method: "GET",
        data: { page: 1, limit: 100, sortOrder: "asc", from: new Date(now.getTime() - DAY_MS).toISOString() },
      }),
      // Which campaign each game already sells through.
      apiCall<{ data: TicketGamesPage[] }>({ endpoint: routes.api.ticketGames, method: "GET", data: { page: 1, limit: 100, status: "all" } }),
    ]).then(([schedules, tickets]) => {
      if (cancelled) return;
      const page = schedules.success ? schedules.data?.data?.[0] : undefined;
      const sellingIn = new Map(
        (tickets.success ? (tickets.data?.data?.[0]?.items ?? []) : [])
          .filter((g) => g.campaign && g.campaign.status === "ACTIVE" && g.campaign.id !== campaign?.id)
          .map((g) => [g.id, g.campaign!.title])
      );
      setUpcoming(
        (page?.schedules ?? [])
          .filter((e) => realStart(e) > now.getTime())
          .map((e) => ({ ...toPickerGame(e, page?.school.id ?? ""), takenBy: sellingIn.get(e.id) }))
          .sort(byStart)
      );
      setLoadedAt(now.getTime());
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [campaign?.id, enabled]);

  const upcomingIds = new Set(upcoming.map((g) => g.id));
  const others = (campaign?.games ?? []).filter((g) => !upcomingIds.has(g.id)).map((g) => ({ ...g, ended: realStart(g) <= loadedAt }));
  return { games: [...upcoming, ...others].sort(byStart), loading };
}

interface CampaignFormProps {
  // The campaign being edited; none to create one.
  campaign: TicketCampaign | null;
  // Edit: reloads the saved campaign after a save stopped part-way, so the next save starts from what was saved.
  onPartialSave?: () => void;
}

// Figma 10.3 Create campaign / 10.4 Edit campaign. Create: the campaign's name, its tickets (title, tickets per game,
// description and amount, "+ Add ticket" for more) and the games it sells for. Edit: the name, the tickets read-only,
// and the games. A tournament campaign belongs to one event, picked first; its games come from that event.
function CampaignForm({ campaign, onPartialSave }: CampaignFormProps) {
  const router = useRouter();
  const isEdit = !!campaign;
  const isTournament = orgKindOf(useAuth().org) === "tournament";
  const [title, setTitle] = useState(campaign?.title ?? "");
  const [rows, setRows] = useState<TicketTypeRow[]>(() => [newRow()]);
  const [gameIds, setGameIds] = useState<string[]>(() => campaign?.games.map((g) => g.id) ?? []);
  const [event, setEvent] = useState<PickedEvent | null>(campaign?.event ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { games, loading: gamesLoading } = useSchoolGames(campaign, !isTournament);

  // Field errors are keyed by yup path, e.g. "types[0].title".
  const errorKey = (i: number, field: TierField) => `types[${i}].${field}`;

  const update = (i: number, field: TierField, value: string | number) => {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));
    const key = errorKey(i, field);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const removeRow = (i: number) => {
    setRows((prev) => prev.filter((_, idx) => idx !== i));
    // Row indices shift after a removal, so stale path-keyed errors no longer line up.
    setErrors((prev): Record<string, string> => (prev.title ? { title: prev.title } : {}));
  };

  // apiCall toasts any refusal, e.g. "This game already sells tickets through another campaign".
  const create = async () => {
    const { success } = await apiCall({
      endpoint: routes.api.ticketCampaigns,
      method: "POST",
      data: {
        title: title.trim(),
        ticketTypes: rows.map(inputFor),
        scheduleEventIds: gameIds,
        // Required for a tournament (400 "Pick the event first"); a school sends none.
        ...(isTournament && event && { eventId: event.id }),
      },
      showSuccessToast: true,
      successMessage: "Campaign created",
    });
    return success;
  };

  // Edit: a PATCH when the name changed, one POST for the games to attach and a DELETE per game to detach. Stops at
  // the first refusal (e.g. "Tickets have already been sold for this game").
  const saveEdits = async (c: TicketCampaign) => {
    const { attach, detach } = gameChanges(gameIds, c);
    const name = title.trim();
    const calls = [
      ...(name !== c.title ? [{ endpoint: routes.api.ticketCampaign(c.id), method: "PATCH" as const, data: { title: name } }] : []),
      ...(attach.length ? [{ endpoint: routes.api.ticketCampaignGames(c.id), method: "POST" as const, data: { scheduleEventIds: attach } }] : []),
      ...detach.map((id) => ({ endpoint: routes.api.ticketCampaignGame(c.id, id), method: "DELETE" as const, data: undefined })),
    ];
    for (const call of calls) {
      const { success } = await apiCall(call);
      if (!success) return false;
    }
    return true;
  };

  const handleSave = async () => {
    const valid = isEdit
      ? await validateAndSetErrors(campaignNameSchema, { title }, setErrors)
      : await validateAndSetErrors(campaignSchema, { title, types: rows }, setErrors);
    // The event error shows with the field errors, not only once they're fixed.
    const eventMissing = !isEdit && isTournament && !event;
    if (eventMissing) setErrors((prev) => ({ ...prev, event: "Pick the event first" }));
    if (!valid || eventMissing) return;
    setSaving(true);
    const ok = campaign ? await saveEdits(campaign) : await create();
    setSaving(false);
    if (ok) router.push(routes.ui.buyTickets);
    // Edits save in steps: what was saved before a refusal stays.
    else if (isEdit) onPartialSave?.();
  };

  return (
    <FormPage
      back={BACK}
      title={isEdit ? "Edit campaign" : "Create campaign"}
      description={isEdit ? campaign.title : "Set up ticket types, then pick the games fans can buy them for."}
      descriptionClassName="leading-6"
      info={{
        title: "What happens next?",
        body: isEdit
          ? "Pick the games this campaign sells tickets for. Sales for each game show up in Orders."
          : "Fans can buy these tickets on the Fan Hub for every game you select. Each sale shows up in Orders.",
      }}
      footer={
        <WizardFooter
          onBack={() => router.push(routes.ui.buyTickets)}
          backLabel="Cancel"
          primaryLabel={saving ? "Saving…" : isEdit ? "Save changes" : "Create campaign"}
          onPrimary={() => void handleSave()}
          primaryDisabled={saving}
          // Figma: 177px, the label centred.
          primaryClassName="w-[177px] px-0"
        />
      }
    >
      <SectionCard title="Campaign" relaxed>
        <Input
          label="Campaign name"
          name="campaignName"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
          }}
          placeholder="e.g. 2026 Season tickets"
          error={errors.title}
          labelClassName={FIELD_LABEL}
        />
      </SectionCard>

      <SectionCard title="Tickets" relaxed>
        {campaign ? (
          // Edit: a campaign's tickets can't change once it exists.
          <TicketTable
            columns={[{ header: "Ticket" }, { header: "Amount", width: "w-[112px]" }, { header: "Per game", width: "w-[112px]" }]}
            minWidth="min-w-[400px]"
            rows={[...campaign.ticketTypes]
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((t) => ({
                key: t.id,
                cells: [
                  t.title,
                  <span key="amount" className="text-base font-semibold leading-6">
                    {formatMoney(t.price)}
                  </span>,
                  t.quantityPerGame.toLocaleString("en-US"),
                ],
              }))}
          />
        ) : (
          <div className="flex flex-col gap-6">
            {rows.map((row, i) => (
              <div key={row.key} className={i > 0 ? "pt-6 border-t border-[#ffffff14]" : undefined}>
                <CampaignFields
                  row={row}
                  onChange={(f, v) => update(i, f, v)}
                  errorOf={(f) => errors[errorKey(i, f)]}
                  onRemove={rows.length > 1 ? () => removeRow(i) : undefined}
                />
              </div>
            ))}
            {errors.types && <p className="text-sm text-error">{errors.types}</p>}
            <Button
              variant="glass"
              size="compact"
              label="+ Add ticket"
              onClick={() => setRows((prev) => [...prev, newRow()])}
              disabled={rows.length >= MAX_TICKETS}
              className="self-start px-4"
            />
          </div>
        )}
      </SectionCard>

      <SectionCard title="Games" relaxed>
        {isTournament ? (
          <EventGamePicker
            event={event}
            onEventChange={(e) => {
              setEvent(e);
              if (errors.event) setErrors((prev) => ({ ...prev, event: "" }));
            }}
            eventLocked={isEdit}
            campaignId={campaign?.id}
            selected={gameIds}
            onChange={setGameIds}
            eventError={errors.event}
          />
        ) : (
          <GamePicker games={games} loading={gamesLoading} selected={gameIds} onChange={setGameIds} />
        )}
      </SectionCard>
    </FormPage>
  );
}

// Edit campaign: the campaign from the campaigns list (there is no single-campaign GET).
function EditCampaign({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const { campaigns, loading, reload } = useTicketCampaigns();
  const campaign = campaigns.find((c) => c.id === campaignId);
  // Only the first load shows the loader; a reload keeps the form (and what was typed) on screen.
  if (loading && !campaign) return <Loader className="mx-auto my-20" />;
  if (!campaign)
    return (
      <div className="flex flex-col gap-6 items-start">
        <p className="text-base leading-6 text-white">This campaign couldn&apos;t be found.</p>
        <Button variant="glass" label="Back to Buy Tickets" onClick={() => router.push(routes.ui.buyTickets)} />
      </div>
    );
  // Keyed, so moving to another campaign's form starts fresh.
  return <CampaignForm key={campaign.id} campaign={campaign} onPartialSave={reload} />;
}

// Buy Tickets' campaign form page: Create campaign, or Edit campaign for `campaignId`.
export default function CampaignFormPage({ campaignId }: { campaignId?: string }) {
  return campaignId ? <EditCampaign campaignId={campaignId} /> : <CampaignForm campaign={null} />;
}
