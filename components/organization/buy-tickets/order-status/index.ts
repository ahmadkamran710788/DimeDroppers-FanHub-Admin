import type { Chip } from "@/components/organization/buy-tickets/data";
import type { TicketOrderStatus } from "@/utils/types/tickets";

// An order's status chip, for the Orders table and Order details (Figma 10.2 draws "Paid"; the others follow the
// same chip in the colours External Links uses for each state).
export const ORDER_STATUS: Record<TicketOrderStatus, Chip> = {
  PAID: { label: "Paid", color: "bg-[#33cc732e]", text: "text-[#73e599]" },
  PENDING: { label: "Pending", color: "bg-[#f5a82e33]", text: "text-[#ffc766]" },
  FAILED: { label: "Failed", color: "bg-[#f24d4d33]", text: "text-[#ff8080]" },
  CANCELLED: { label: "Cancelled", color: "bg-[#ffffff1a]", text: "text-[#cccccc]" },
};
