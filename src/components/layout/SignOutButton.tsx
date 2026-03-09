"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const { signOut } = useAuthActions();

  async function handleSignOut() {
    await signOut();
    window.location.assign("/");
  }

  return (
    <Button onClick={handleSignOut} size="sm" variant="ghost">
      Sign Out
    </Button>
  );
}
