"use client";

import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import StatusPill from "@/components/common/status-pill";
import { gameDay, gameName, gameShortDay, gameTime, plural } from "@/components/organization/buy-tickets/data";
import { ORDER_STATUS } from "@/components/organization/buy-tickets/order-status";
import { formatMoney } from "@/utils/helper";
import type { TicketGame, TicketOrder } from "@/utils/types/tickets";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// The API has no order number yet: the start of the order's id stands in for Figma's "#1042".
const orderRef = (o: TicketOrder) => `#${o.id.slice(0, 8).toUpperCase()}`;

// "vs Sparks · Wed, Dec 17 · 4:00 PM".
const gameLine = (g: TicketGame) => `${gameName(g)} · ${gameDay(g, false)} · ${gameTime(g, false)}`;

// A label on the left and its value on the right (Campaign, Game, Subtotal).
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 text-sm leading-5">
      <span className="flex-1 min-w-0 text-[#ffffff99]">{label}</span>
      <span className="max-w-[70%] text-right text-white break-words">{value}</span>
    </div>
  );
}

// Figma 10.2b "Order details": the buyer and status, the campaign and game, each ticket line, the totals and the
// tickets issued, with Close under a rule.
export default function OrderReceiptModal({ order, onClose }: { order: TicketOrder; onClose: () => void }) {
  const chip = ORDER_STATUS[order.status];
  const when = order.paidAt ? `Paid ${fmtDate(order.paidAt)} · ${fmtTime(order.paidAt)}` : `Placed ${fmtDate(order.createdAt)} · ${fmtTime(order.createdAt)}`;
  // The games the order is for, once each. With more than one, each line names its own.
  const games = [...new Map(order.lines.flatMap((l) => (l.scheduleEvent ? [[l.scheduleEvent.id, l.scheduleEvent] as const] : []))).values()];
  const oneGame = games.length === 1;

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="dark"
      // Figma: 520px, its own Top / scroll area / footer, so the frame has no padding of its own.
      className="max-w-[min(520px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] p-0 gap-0 overflow-hidden"
    >
      <div className="shrink-0 flex flex-col gap-2 px-6 sm:px-8 pt-8 pb-6">
        <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Order details</h2>
        <p className="text-sm leading-5 text-[#ffffffb3]">{`Order ${orderRef(order)} · ${when}`}</p>
      </div>

      {/* The 16px right gutter holds the scrollbar when the order is long. */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain panel-scroll pl-6 sm:pl-8 pr-2 sm:pr-4">
        <div className="flex flex-col gap-6 pb-2 pr-4">
          <div className="flex items-center gap-4 p-4 rounded-[12px] bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <span className="text-base font-semibold leading-6 text-white truncate">{order.holderName || "Guest"}</span>
              <span className="text-xs leading-[19px] text-[#ffffff99] truncate">{order.holderEmail || "No email"}</span>
            </div>
            <StatusPill label={chip.label} color={chip.color} textClassName={chip.text} />
          </div>

          <div className="flex flex-col gap-3">
            <InfoRow label="Campaign" value={order.campaignTitle || "—"} />
            {games.length > 0 && (
              <InfoRow label={oneGame ? "Game" : "Games"} value={oneGame ? gameLine(games[0]) : plural(games.length, "game")} />
            )}
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium leading-4 uppercase text-[#ffffffb3]">Tickets</span>
            <div className="flex flex-col">
              {order.lines.length === 0 && <p className="text-sm leading-5 text-[#ffffff99]">No ticket lines recorded.</p>}
              {order.lines.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center gap-4 px-4 py-3 bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]"
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="text-sm leading-5 text-white break-words">{l.titleSnapshot}</span>
                    <span className="text-xs leading-[19px] text-[#ffffff99]">
                      {[
                        !oneGame && l.scheduleEvent ? `${gameName(l.scheduleEvent)}, ${gameShortDay(l.scheduleEvent)}` : null,
                        `${l.quantity} × ${formatMoney(l.unitPrice)}`,
                        plural(l.quantity, "ticket"),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  <span className="shrink-0 text-base font-semibold leading-6 text-white">{formatMoney(l.unitPrice * l.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <InfoRow label="Subtotal" value={formatMoney(order.subtotal)} />
            {order.dimesDiscount > 0 && (
              <InfoRow label={`Dimes (${order.dimesApplied.toLocaleString("en-US")})`} value={`−${formatMoney(order.dimesDiscount)}`} />
            )}
            <div className="flex items-start gap-4 text-base font-semibold leading-6 text-white">
              <span className="flex-1 min-w-0">Total</span>
              <span className="shrink-0">{formatMoney(order.total)}</span>
            </div>
            <p className="text-xs leading-[19px] text-[#ffffff99]">{`${plural(order.ticketsIssued, "ticket")} issued`}</p>
          </div>
        </div>
      </div>

      <div className="shrink-0 flex items-center justify-end gap-4 px-6 sm:px-8 py-6 border-t border-[#ffffff14]">
        <Button variant="glass" label="Close" onClick={onClose} className="px-6" />
      </div>
    </Modal>
  );
}
