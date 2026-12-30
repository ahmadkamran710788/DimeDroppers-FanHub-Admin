import type { ReactNode } from "react";

// A popup's row of full-width buttons (Cancel, then the action), 12px apart. On phones the buttons lose their 120px
// minimum and some padding, so "Save Changes" stays on one line and the row stays inside the popup.
export default function ModalActions({ children }: { children: ReactNode }) {
  return (
    <div className="w-full flex gap-3 max-sm:*:min-w-auto max-sm:*:px-3 max-sm:*:whitespace-nowrap">{children}</div>
  );
}
