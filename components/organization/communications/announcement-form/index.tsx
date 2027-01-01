"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import FormPage, { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import WizardFooter from "@/components/common/wizard-footer";
import {
  FOLLOWER_OPTIONS,
  MESSAGE_MAX,
  SEND_COMING_SOON,
  TITLE_MAX,
  type FollowerScope,
  type SendTo,
} from "@/components/organization/communications/data";
import GamesPicker from "@/components/organization/communications/games-picker";
import { announcementSchema } from "@/components/organization/communications/schema";
import SendToCards from "@/components/organization/communications/send-to-cards";
import { useAnnouncementGames } from "@/components/organization/communications/use-announcement-games";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

interface AnnouncementFormState {
  sendTo: SendTo;
  followers: FollowerScope;
  teamId: string;
  title: string;
  message: string;
  games: string[];
}

const EMPTY: AnnouncementFormState = { sendTo: "followers", followers: "all", teamId: "", title: "", message: "", games: [] };

// Figma 1665:17517 / 1728:16545 "New announcement": who it goes to, then the announcement itself, beside "What happens
// next?". The backend has no announcements yet, so Send checks the form and says it's coming soon; nothing is sent.
export default function AnnouncementForm() {
  const router = useRouter();
  const [form, setForm] = useState<AnnouncementFormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { teams, loading: teamsLoading } = useOrgTeams();
  const teamFollowers = form.sendTo === "followers" && form.followers === "team";
  const { options: gameOptions, loading: gamesLoading } = useAnnouncementGames(teamFollowers && form.teamId ? form.teamId : null);

  const update = <K extends keyof AnnouncementFormState>(key: K, value: AnnouncementFormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const back = () => router.push(routes.ui.communicationsAnnouncements);

  const send = async () => {
    if (!(await validateAndSetErrors(announcementSchema, form, setErrors))) return;
    toast(SEND_COMING_SOON);
  };

  return (
    <FormPage
      back={{ href: routes.ui.communicationsAnnouncements, label: "Back to Announcements" }}
      title="New announcement"
      description="Send news to your whole organization or only to your followers."
      descriptionClassName="leading-6"
      info={{ title: "What happens next?", body: "Fans see it in Messages, on the Announcements tab of the app." }}
      footer={
        <WizardFooter onBack={back} backLabel="Cancel" backClassName="px-6" primaryLabel="Send Announcement" onPrimary={() => void send()} />
      }
    >
      <SectionCard title="Send to" relaxed>
        <SendToCards value={form.sendTo} onChange={(v) => update("sendTo", v)} ariaLabel="Send to" />
        {/* The whole fan hub needs no audience; only one team's followers need the team. */}
        {form.sendTo === "followers" && (
          <Select
            label="Followers"
            required
            name="followers"
            value={form.followers}
            onChange={(e) => {
              update("followers", e.target.value as FollowerScope);
              // Games belong to a team: a new audience starts the list over.
              update("games", []);
            }}
            options={FOLLOWER_OPTIONS}
            error={errors.followers}
            labelClassName={FIELD_LABEL}
          />
        )}
        {teamFollowers && (
          <Select
            label="Team"
            required
            name="teamId"
            value={form.teamId}
            onChange={(e) => {
              update("teamId", e.target.value);
              update("games", []);
            }}
            options={teams.map((t) => ({ label: t.name, value: t.id }))}
            placeholder={teamsLoading ? "Loading teams…" : teams.length ? "Select a team" : "No teams yet"}
            disabled={!teamsLoading && teams.length === 0}
            error={errors.teamId}
            labelClassName={FIELD_LABEL}
          />
        )}
      </SectionCard>

      <SectionCard title="Announcement" relaxed>
        <Input
          label="Title"
          required
          name="title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="e.g. Game moved to 7:00 PM"
          maxLength={TITLE_MAX}
          counterInLabel
          error={errors.title}
          labelClassName={FIELD_LABEL}
        />
        <Textarea
          label="Message"
          required
          name="message"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="Tell your fans what's happening"
          maxLength={MESSAGE_MAX}
          counterInLabel
          plainCounter
          error={errors.message}
          labelClassName="leading-6"
          fieldClassName="h-[120px] px-[14px] py-[10px] leading-6 border-[#0b1c2d1c] shadow-[inset_0px_1px_0px_0px_#ffffff29]"
        />
        <GamesPicker
          name="games"
          label="Games (optional)"
          options={gameOptions}
          value={form.games}
          onChange={(v) => update("games", v)}
          placeholder={gamesLoading ? "Loading games…" : "Select games"}
        />
      </SectionCard>
    </FormPage>
  );
}
