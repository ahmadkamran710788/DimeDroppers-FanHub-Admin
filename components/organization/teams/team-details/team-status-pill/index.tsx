import StatusPill from "@/components/common/status-pill";

interface TeamStatusPillProps {
  label: string;
  // Labels drawn green (Figma: "Active" everywhere, and "Invited" on the Players tab); the rest are grey.
  green?: readonly string[];
}

// Figma's status pill in the Team detail tables: green with navy text, or 12% white with #bfbfc7 text
// ("Not invited", the Staff tab's "Invited"), each with a faint bottom edge.
export default function TeamStatusPill({ label, green = ["Active"] }: TeamStatusPillProps) {
  const on = green.includes(label);
  return (
    <StatusPill
      label={label}
      color={on ? "bg-success" : "bg-[#ffffff1f]"}
      className="backdrop-blur-[52px] shadow-[inset_0px_-1px_0px_0px_#ffffff33]"
      textClassName={on ? undefined : "text-[#bfbfc7]"}
    />
  );
}
