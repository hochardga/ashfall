import { InvestigatorProfileForm } from "@/components/features/onboarding/InvestigatorProfileForm";
import { requirePendingOnboarding } from "@/lib/auth";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next || "/dashboard";

  await requirePendingOnboarding(nextPath);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111318] px-6 py-16">
      <InvestigatorProfileForm nextPath={nextPath} />
    </main>
  );
}
