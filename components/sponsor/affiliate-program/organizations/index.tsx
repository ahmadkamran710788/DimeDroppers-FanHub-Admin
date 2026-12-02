"use client";

import { useState } from "react";
import MyOrganizations from "@/components/sponsor/affiliate-program/organizations/my-organizations";
import FindOrganizations from "@/components/sponsor/affiliate-program/organizations/find-organizations";

// Organizations tab: the merchant's links, then the directory to add more. A change in one loads the other again.
export default function AffiliateOrganizations() {
  const [linksChanged, setLinksChanged] = useState(0);
  const [directoryChanged, setDirectoryChanged] = useState(0);
  return (
    <div className="flex flex-col gap-6">
      <MyOrganizations refreshKey={linksChanged} onChanged={() => setDirectoryChanged((n) => n + 1)} />
      <FindOrganizations refreshKey={directoryChanged} onChanged={() => setLinksChanged((n) => n + 1)} />
    </div>
  );
}
