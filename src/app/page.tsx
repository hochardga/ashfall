import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";

export default async function HomePage() {
  const health = await fetchQuery(api.health.status, {});

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111318] px-6 py-16 text-[#f4f1eb]">
      <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#b89a62]">
          Ashfall Investigative Collective
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">
          A narrative-first mystery platform for armchair investigators.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
          The foundation is now in place for onboarding, active cases, evidence
          review, and subscription-based premium investigations.
        </p>
        <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm text-white/70">
          <p className="font-medium uppercase tracking-[0.2em] text-[#b89a62]">
            Convex Probe
          </p>
          <p className="mt-3 text-base text-white/90">
            {health.service} responded {health.status} at {health.checkedAt}
          </p>
        </div>
      </div>
    </main>
  );
}
