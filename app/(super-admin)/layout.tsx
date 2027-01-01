import type { Metadata } from "next";
import "@/components/super-admin/graphics-studio/studio.css";
import { routes } from "@/utils/routes";

export const metadata: Metadata = {
  title: "Dime Brand Graphics Studio",
};

// The super admin's pages: full-screen, without the organisation or sponsor panel around them. The Graphics
// Studio has its own light design, so its stylesheet sets the page's font and background back from the
// admin's (it looks for this `data-graphics-studio` box, the original's `#app`).
export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The developer's mobile campaign view brings its own stylesheet; it is served as it is (see
          utils/graphics-studio/mobile-runtime). */}
      <link rel="stylesheet" href={routes.ui.superAdmin.graphicsStudioAsset("mobile.css")} precedence="default" />
      <div data-graphics-studio>{children}</div>
    </>
  );
}
