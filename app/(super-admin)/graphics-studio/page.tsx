import GraphicsStudio from "@/components/super-admin/graphics-studio";

// Where a super admin lands after sign-in (proxy.ts). ?tab= and ?template= are read in the browser, as in
// the developer's studio.
export default function GraphicsStudioPage() {
  return <GraphicsStudio />;
}
