"use client";

import { Fragment, useCallback } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { SHEET_BUTTON } from "@/components/super-admin/graphics-studio/sheet";
import { useGraphicsStudio } from "@/context/graphics-studio";

// The guide's eight sections, word for word as the developer wrote them.
const GUIDE: [string, string][] = [
  ["Design a Fan Hub campaign", "Choose Challenges, Quests, Predictions or Voting in Campaigns. Edit the banner and mobile copy, then use Setup for activities, timing, choices and rewards. Preview interactions are simulated. Export a Mobile project ZIP to keep editing or use Export all 14 for a developer handoff."],
  ["Build a mobile Partner Offer", "Pick a game-day or affiliate template under Partner Offers. Edit the banner in Text, adjust your ticket in Offer, then try the claim and Wallet states in Mobile preview. Save & create challenge copies the offer design to a separate campaign. Previews are simulations. Download a mobile kit for the app or an editable project to keep working."],
  ["Start with a brand kit", "Save your business name, logo, colors and optional school partner. The kit updates the template previews and fills empty sponsor spaces in Sports. Use sample brands to turn it off."],
  ["Choose a campaign", "Search for a business or filter by industry, partnership, campaign or pack. The Restaurants category also filters by cuisine and service type. Change the pack in the editor to keep the content and try a different layout."],
  ["Customize your offer", "Click the graphic or select an editor tab. Use Offer to add a promo code, call to action, dates, disclosure or a QR code for a link you supply. There is no automatic posting or transaction tracking. Review fictional offers, partner names and terms before sharing."],
  ["Use your own media", "Replace a sample with an approved photo or video. Drag the picture to frame it, or switch to the logo. Use Partner to add a school or team. Video downloads are silent and limited to 15 seconds in supported browsers."],
  ["Save or take a copy", "Save keeps designs in this browser. Download an editable project to back up your work or move it to another device. Reopen it with Open project. Uploaded photos and video stay in the project."],
  ["Schedules and scores", "Use Events to import three columns or type games directly. Long schedules split into pages. For scores, change the status and totals in Text, then export a fresh graphic."],
];

// Opens "Using Brand Graphics Studio": the guide, with Open project and Done under it.
export function useHelp(onOpenProject: () => void) {
  const { showSheet, dismissSheet } = useGraphicsStudio();
  return useCallback(() => {
    showSheet({
      title: "Using Brand Graphics Studio",
      body: (
        <div>
          {GUIDE.map(([heading, text], i) => (
            <Fragment key={heading}>
              <h3 className="text-[1rem] font-bold tracking-[-.02em]">{heading}</h3>
              <p className={i === GUIDE.length - 1 ? "mt-[5px] mb-0 text-[.9rem] leading-[1.6] text-[#626b7a]" : "mt-[5px] mb-[15px] text-[.9rem] leading-[1.6] text-[#626b7a]"}>{text}</p>
            </Fragment>
          ))}
        </div>
      ),
      footer: (
        <>
          <StudioButton kind="btn" onClick={onOpenProject} className={SHEET_BUTTON}>
            <Icon name="upload" size={18} />
            Open project
          </StudioButton>
          <span className="flex-1" />
          <StudioButton kind="btn" tone="primary" onClick={dismissSheet} className={SHEET_BUTTON}>
            Done
          </StudioButton>
        </>
      ),
    });
  }, [showSheet, dismissSheet, onOpenProject]);
}
