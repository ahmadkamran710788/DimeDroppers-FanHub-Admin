"use client";

import { useSyncExternalStore } from "react";
import BrandEditor from "@/components/super-admin/graphics-studio/brand-editor";
import { BrandEditorProvider, useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import CampaignEditor from "@/components/super-admin/graphics-studio/campaign-editor";
import StudioDialog from "@/components/super-admin/graphics-studio/dialog";
import Library from "@/components/super-admin/graphics-studio/library";
import Sheet from "@/components/super-admin/graphics-studio/sheet";
import Splash from "@/components/super-admin/graphics-studio/splash";
import Toast from "@/components/super-admin/graphics-studio/toast";
import { GraphicsStudioProvider, useGraphicsStudio } from "@/context/graphics-studio";

function Screens() {
  const { ready, campaign } = useGraphicsStudio();
  const brand = useBrandEditor();
  useSyncExternalStore(brand.subscribe, brand.getSnapshot, brand.getSnapshot);
  if (!ready) return <Splash />;
  return (
    <>
      {/* Each design opened gets a fresh editor screen. */}
      {campaign ? <CampaignEditor open={campaign} /> : brand.inEditor ? <BrandEditor key={brand.opened} /> : <Library />}
      <Sheet />
      <StudioDialog />
      <Toast />
    </>
  );
}

// The Graphics Studio: the developer's Brand Graphics Studio rebuilt in React and kept identical to it
// (docs/ui/graphics-studio-parity compares the two): the library with its six tabs, the campaign editor, and
// the Brands, Sports and Partner Offers editor.
export default function GraphicsStudio() {
  return (
    <GraphicsStudioProvider>
      <BrandEditorProvider>
        <Screens />
      </BrandEditorProvider>
    </GraphicsStudioProvider>
  );
}
