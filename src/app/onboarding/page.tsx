"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { api } from "@convex/_generated/api";
import { OnboardingForm } from "@/components/features/onboarding/OnboardingForm";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export default function OnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const profile = useQuery(api.users.getProfile);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (profile?.isComplete) {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  if (isLoading || profile === undefined) {
    return (
      <Card className="max-w-2xl space-y-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-28 w-full" />
      </Card>
    );
  }

  return (
    <OnboardingForm
      initialAlias={profile?.investigatorAlias}
      initialDisplayName={profile?.displayName}
    />
  );
}
