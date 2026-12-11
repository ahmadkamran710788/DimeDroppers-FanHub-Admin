import TeamAvatar from "@/components/common/team-avatar";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";

type Values = Record<string, unknown>;

// Fields that make the header, so they aren't rows as well.
const NAME_KEYS = ["name", "title"];
const TYPE_KEYS = ["type", "orgType", "organizationType", "category"];
const LOGO_KEYS = ["logoUrl", "logo", "imageUrl", "crestUrl"];
const STATUS_KEYS = ["status", "state"];

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const firstText = (values: Values, keys: string[]) => {
  const key = keys.find((k) => text(values[k]));
  return key ? { key, value: text(values[key]) } : null;
};

interface ProfileCardProps {
  record: Values;
}

// The organization's profile as fans see it: its logo, name, type and town at the top, then the filled-in
// fields (colours, address, contact, links). Social links it hasn't added show as "not added".
export default function ProfileCard({ record }: ProfileCardProps) {
  const name = firstText(record, NAME_KEYS);
  const type = firstText(record, TYPE_KEYS);
  const logo = firstText(record, LOGO_KEYS);
  const status = firstText(record, STATUS_KEYS);
  const address = typeof record.address === "object" && record.address !== null ? (record.address as Values) : record;
  const town = [text(address.city), text(address.state)].filter(Boolean).join(", ");
  const subtitle = [type?.value, town].filter(Boolean).join(" · ");

  const header = new Set([name?.key, type?.key, logo?.key, status?.key].filter((k): k is string => !!k));
  // The social links record already shows the missing ones.
  const hasSocialLinks = typeof record.socialLinks === "object" && record.socialLinks !== null;
  const rest = Object.fromEntries(
    Object.entries(record).filter(([key]) => !header.has(key) && !(hasSocialLinks && key === "missingSocialLinks"))
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <TeamAvatar name={name?.value ?? "Organization"} logo={logo?.value ?? null} size={48} className="size-12 text-base" />
        <span className="min-w-0 flex-1 flex flex-col gap-0.5">
          <span className="text-base font-semibold text-white break-words">{name?.value ?? "Your organization"}</span>
          {subtitle && <span className="text-sm text-white/60 break-words">{subtitle}</span>}
        </span>
        {status && <StatusChip status={status.value} />}
      </div>
      {/* Every contact field (name, role, email, phone) and the organisation's time zone ("ET") as rows. */}
      <KeyValueList values={rest} hideEmpty showZone />
    </div>
  );
}
