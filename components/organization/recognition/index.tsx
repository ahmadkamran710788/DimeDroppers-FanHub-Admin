"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import PageHeading from "@/components/common/page-heading";
import Tabs from "@/components/common/tabs";
import FanWall from "@/components/organization/recognition/fan-wall";
import RecognitionPosts from "@/components/organization/recognition/recognition-posts";
import { routes } from "@/utils/routes";

const SECTIONS = ["Recognition posts", "Fan wall photos"] as const;
export type RecognitionSection = (typeof SECTIONS)[number];

// The fan app link and uploading photos have no API yet.
const comingSoon = () => toast("Coming soon.");

// Recognition & Fan Wall (Figma 14.1 / 14.2): the heading with View Fan App and the tab's own button, then the
// Recognition posts and Fan wall photos tabs.
export default function RecognitionPage({ initialSection = "Fan wall photos" }: { initialSection?: RecognitionSection }) {
  const router = useRouter();
  const [section, setSection] = useState<RecognitionSection>(initialSection);
  const posts = section === "Recognition posts";

  return (
    <div className="flex flex-col gap-10 pb-10">
      <PageHeading
        title="Recognition & Fan Wall"
        description="Manage recognition posts and fan photos to celebrate your community."
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Button variant="glass" label="View Fan App" onClick={comingSoon} className="px-6" />
            {posts ? (
              <Button variant="cta" label="Add Recognition" onClick={() => router.push(routes.ui.addRecognition)} />
            ) : (
              <Button variant="cta" label="Upload Photos" onClick={comingSoon} />
            )}
          </div>
        }
      />

      <Tabs tabs={SECTIONS} active={section} onChange={setSection} size="panel" />

      {posts ? <RecognitionPosts /> : <FanWall />}
    </div>
  );
}
