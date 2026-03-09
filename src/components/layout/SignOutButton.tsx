"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const { signOut } = useAuthActions();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignOut() {
    setError(null);
    setIsSubmitting(true);

    try {
      await signOut();
      window.location.assign("/");
    } catch {
      setError("Unable to sign out right now. Try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="text-right">
      <Button disabled={isSubmitting} onClick={handleSignOut} size="sm" variant="ghost">
        {isSubmitting ? "Signing Out..." : "Sign Out"}
      </Button>
      {error ? (
        <p className="mt-2 text-xs text-ashfall-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
