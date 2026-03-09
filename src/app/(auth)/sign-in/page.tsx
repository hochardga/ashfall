import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/SignInForm";
import { getViewerState } from "@/lib/auth";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next || "/dashboard";
  const { user } = await getViewerState();

  if (user) {
    redirect(user.onboardingCompleted ? nextPath : "/onboarding");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111318] px-6 py-16">
      <SignInForm nextPath={nextPath} />
    </main>
  );
}
