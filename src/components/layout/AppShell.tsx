"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/layout/SignOutButton";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", hint: "Cases" },
  { href: "/account/billing", label: "Billing", hint: "Membership" },
];

function getHeaderCopy(pathname: string) {
  if (pathname.startsWith("/case/")) {
    return {
      title: "Investigation in progress",
      body:
        "Briefing, active objective, and unlocked evidence stay aligned here so the clue chain is easy to follow.",
      badge: "Field File",
    };
  }

  if (pathname.startsWith("/resolution/")) {
    return {
      title: "Resolution staging",
      body:
        "Solved cases hand off into the debrief route from here while the final narrative flow is still being built.",
      badge: "Debrief",
    };
  }

  if (pathname.startsWith("/account/")) {
    return {
      title: "Membership controls",
      body:
        "Billing remains a protected route so entitlement work can land without changing the surrounding shell.",
      badge: "Account",
    };
  }

  return {
    title: "Case library",
    body:
      "Phase 1 is focused on getting new investigators from onboarding to their first unlocked director update without friction.",
    badge: "Phase 1",
  };
}

export function AppShell({
  children,
  userAlias,
  userName,
}: {
  children: ReactNode;
  userAlias: string;
  userName: string;
}) {
  const pathname = usePathname();
  const headerCopy = getHeaderCopy(pathname);

  return (
    <div className="min-h-screen bg-transparent text-ashfall-text">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
        <aside className="w-full rounded-lg border border-ashfall-border/80 bg-ashfall-surface/88 p-4 shadow-card backdrop-blur lg:sticky lg:top-8 lg:w-80 lg:self-start lg:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-ashfall-border/70 pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-ashfall-secondary">
                Ashfall
              </p>
              <h1 className="mt-3 text-3xl text-ashfall-text">
                Investigative Collective
              </h1>
            </div>
            <StatusBadge tone="warning">Beta</StatusBadge>
          </div>
          <div className="mt-5 rounded-lg border border-ashfall-border/70 bg-ashfall-surface-alt/70 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-ashfall-text-muted">
              Active Investigator
            </p>
            <p className="mt-3 text-xl text-ashfall-text">{userName}</p>
            <p className="mt-1 font-mono text-sm text-ashfall-secondary">@{userAlias}</p>
          </div>
          <nav className="mt-5 space-y-2">
            {navItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  className={cn(
                    "block rounded-lg border px-4 py-3 transition duration-base",
                    active
                      ? "border-ashfall-secondary/40 bg-ashfall-secondary/12 text-ashfall-text"
                      : "border-transparent bg-transparent text-ashfall-text-muted hover:border-ashfall-border/80 hover:bg-white/5 hover:text-ashfall-text",
                  )}
                  href={item.href}
                  key={item.href}
                >
                  <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary/80">
                    {item.hint}
                  </p>
                  <p className="mt-1 text-base">{item.label}</p>
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 flex items-center justify-between border-t border-ashfall-border/70 pt-4">
            <p className="text-sm text-ashfall-text-muted">Dark-noir base shell</p>
            <SignOutButton />
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="mb-6 flex flex-col gap-4 rounded-lg border border-ashfall-border/70 bg-black/10 px-5 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-ashfall-secondary">
                {headerCopy.title}
              </p>
              <p className="mt-2 text-sm text-ashfall-text-muted">
                {headerCopy.body}
              </p>
            </div>
            <StatusBadge tone="info">{headerCopy.badge}</StatusBadge>
          </header>
          <main className="pb-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
