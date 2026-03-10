import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { requireOnboardedUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireOnboardedUser("/dashboard");

  return (
    <AppShell
      userAlias={user.investigatorAlias || "pending-alias"}
      userName={user.displayName || user.name || user.email || "Investigator"}
    >
      {children}
    </AppShell>
  );
}
