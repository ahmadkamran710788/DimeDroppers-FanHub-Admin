"use client";

import InfoCard from "@/components/common/info-card";
import PageHeading from "@/components/common/page-heading";
import ExternalLinkCard from "@/components/organization/external-links/external-link-card";
import { EXTERNAL_LINKS, PAGE_COPY, PROFILE_LINKS } from "@/components/organization/external-links/data";
import ProfileLinksCard from "@/components/organization/external-links/profile-links-card";
import { orgKindOf, useAuth } from "@/context/auth";

// Figma External Links (6.1–6.3, 1025:5458): a card per feature link, then Website and Social media, in the 736px
// column, and the "Where fans see links" note beside them.
export default function ExternalLinksPage() {
  // A tournament has no GoFan ticketing or NFHS Network streaming; a school has no team store.
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  const links = EXTERNAL_LINKS.filter((l) => (isTournament ? !l.schoolOnly : !l.tournamentOnly));
  const copy = PAGE_COPY[isTournament ? "tournament" : "school"];

  return (
    <div className="flex flex-col gap-6 sm:gap-10">
      <PageHeading title="External links" description={copy.description} descriptionClassName="max-w-none" />

      {/* Figma: the 736px column and the 348px note, 40px apart. At 1440px that is 4px more than the content width,
          and Figma lets the note run past the edge rather than narrow the cards. The breakpoint is in rem (90rem =
          1440px) so Tailwind sorts it after `xl`. */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_348px] min-[90rem]:grid-cols-[minmax(736px,1fr)_348px] gap-6 sm:gap-10 items-start">
        <div className="min-w-0 flex flex-col gap-6 sm:gap-10">
          {links.map((link) => (
            <ExternalLinkCard key={link.id} config={link} />
          ))}
          {PROFILE_LINKS.map((links) => (
            <ProfileLinksCard key={links.id} config={links} />
          ))}
        </div>
        <InfoCard title="Where fans see links" className="backdrop-blur-[24px]">
          {copy.whereFansSee}
        </InfoCard>
      </div>
    </div>
  );
}
