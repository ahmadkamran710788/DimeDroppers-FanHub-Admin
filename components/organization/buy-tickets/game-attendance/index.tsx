"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/common/loader";
import TicketTable from "@/components/organization/buy-tickets/ticket-table";
import apiCall from "@/utils/api-call";
import { formatMoney } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { TicketAttendance, TicketScheduleGame } from "@/utils/types/tickets";

const COLUMNS = [
  { header: "Ticket" },
  { header: "Price", width: "w-[128px]" },
  { header: "Sold", width: "w-[112px]" },
  { header: "Tickets issued", width: "w-[144px]" },
  { header: "Revenue", width: "w-[128px]" },
  { header: "Scanned", width: "w-[112px]" },
];

const count = (n: number) => n.toLocaleString("en-US");

// Figma 10.1 "Expanded · Tickets sold": an opened game's tickets per ticket type, from the attendance endpoint
// (sold, voided and scanned) with each type's price from the game's own row. Loads on open.
export default function GameAttendance({ game }: { game: TicketScheduleGame }) {
  const [attendance, setAttendance] = useState<TicketAttendance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: TicketAttendance[] }>({ endpoint: routes.api.ticketGameAttendance(game.id), method: "GET" }).then((result) => {
      if (cancelled) return;
      setAttendance(result.success ? (result.data?.data?.[0] ?? null) : null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [game.id]);

  return (
    <div className="flex flex-col gap-4 px-6 pt-4 pb-6 bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
      <div className="flex flex-col gap-1">
        <h4 className="text-base font-semibold leading-6 text-white">Tickets sold</h4>
        <p className="text-xs leading-[19px] text-[#ffffff99]">Tickets sold for this game, per ticket type.</p>
      </div>
      <AttendanceBody loading={loading} attendance={attendance} game={game} />
    </div>
  );
}

function AttendanceBody({ loading, attendance, game }: { loading: boolean; attendance: TicketAttendance | null; game: TicketScheduleGame }) {
  if (loading) return <Loader className="mx-auto my-2" />;
  if (!attendance) return <p className="text-sm leading-5 text-[#ffffff99]">Couldn&apos;t load this game&apos;s tickets.</p>;
  // The API lists only the ticket types with tickets issued for this game.
  if (attendance.byTicketType.length === 0) return <p className="text-sm leading-5 text-[#ffffff99]">No tickets sold for this game yet.</p>;

  const priceOf = new Map(game.ticketTypes.map((t) => [t.id, t.price]));
  const lines = attendance.byTicketType.map((t) => {
    const price = priceOf.get(t.ticketTypeId);
    // Issued: sold and still valid (a voided ticket no longer gets in).
    const issued = Math.max(0, t.sold - t.voided);
    return { ...t, price, issued, revenue: price !== undefined ? price * t.sold : undefined };
  });
  const sum = (pick: (l: (typeof lines)[number]) => number) => lines.reduce((s, l) => s + pick(l), 0);
  const revenueKnown = lines.every((l) => l.revenue !== undefined);

  return (
    <TicketTable
      columns={COLUMNS}
      minWidth="min-w-[720px]"
      rows={lines.map((l) => ({
        key: l.ticketTypeId,
        cells: [
          l.title,
          <span key="price" className="text-[#ffffffb3]">
            {l.price !== undefined ? formatMoney(l.price) : "—"}
          </span>,
          count(l.sold),
          count(l.issued),
          l.revenue !== undefined ? formatMoney(l.revenue) : "—",
          count(l.scanned),
        ],
      }))}
      footer={[
        "Total",
        // Figma leaves the Price total empty; its 24px line keeps the row 48px.
        <span key="price" className="text-base font-semibold leading-6" aria-hidden>
          {"​"}
        </span>,
        count(sum((l) => l.sold)),
        count(sum((l) => l.issued)),
        revenueKnown ? formatMoney(sum((l) => l.revenue ?? 0)) : "—",
        count(sum((l) => l.scanned)),
      ]}
    />
  );
}
