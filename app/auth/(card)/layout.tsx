import AuthShell from "@/components/auth/auth-shell";

// The account-type and organization-type choosers: the design's centred screens. Each page draws its own card
// (AuthCard), as their widths differ. Sign-in has its own split layout, outside this group.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
