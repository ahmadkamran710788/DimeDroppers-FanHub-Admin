"use client";

import toast from "react-hot-toast";
import Button from "@/components/common/button";
import IntegrationRow from "@/components/common/integration-row";
import SectionCard from "@/components/common/section-card";
import { SCHOOL_CONNECTORS } from "@/components/organization/schedule/import-schedule/data";

// Figma "Connect other platforms" (2.5a School): the athletic platforms a school can link. None of them has a
// backend integration yet, so Connect says so instead of pretending to connect.
export default function ConnectorsCard({ badge }: { badge: string }) {
  return (
    <SectionCard
      badge={badge}
      relaxed
      title="Connect other platforms"
      description="Connect the athletic platform your school already uses. Games sync automatically."
    >
      <div className="flex flex-col gap-4">
        {SCHOOL_CONNECTORS.map((c) => (
          <IntegrationRow
            key={c.id}
            logo={c.initials}
            name={c.name}
            description={c.description}
            action={
              <Button
                variant="glass"
                label="Connect"
                onClick={() => toast(`Connecting ${c.name} is coming soon.`)}
                className="px-6"
              />
            }
          />
        ))}
      </div>
    </SectionCard>
  );
}
