import Link from "next/link";
import { ReactNode } from "react";

export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <div className="grain" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 rounded-[28px] border border-border bg-panel px-6 py-5 shadow-dossier backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="group inline-flex items-center gap-4">
            <div className="rounded-full border border-brass/50 bg-brass/10 px-3 py-1 text-[0.65rem] uppercase tracking-[0.28em] text-brass">
              Ashfall
            </div>
            <div>
              <div className="font-display text-2xl tracking-[0.02em] text-ink">Investigative Collective</div>
              <div className="text-sm text-mist/70">
                Immersive, clue-driven investigations built around narrative reveals.
              </div>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-3 text-sm text-mist/80">
            <Link className="rounded-full border border-transparent px-3 py-2 transition hover:border-border hover:bg-white/5 hover:text-ink" href="/dashboard">
              Cases
            </Link>
            <Link className="rounded-full border border-transparent px-3 py-2 transition hover:border-border hover:bg-white/5 hover:text-ink" href="/account/billing">
              Billing
            </Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
