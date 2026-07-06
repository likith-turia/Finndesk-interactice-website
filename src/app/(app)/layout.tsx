import type { ReactNode } from "react";
import AppShell from "@/components/shell/app-shell";
import { CaptableProvider } from "@/lib/captable-context";
import { ComplianceProvider } from "@/lib/compliance-context";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <CaptableProvider>
      <ComplianceProvider>
        <AppShell>{children}</AppShell>
      </ComplianceProvider>
    </CaptableProvider>
  );
}
