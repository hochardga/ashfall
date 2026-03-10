"use client";

import Link from "next/link";
import { MarkdownBlock } from "@/components/ui/MarkdownBlock";
import { Button } from "@/components/ui/Button";

export function DirectorUpdateModal({
  caseSolved,
  ctaHref,
  ctaLabel,
  isOpen,
  markdown,
  onClose,
}: {
  caseSolved: boolean;
  ctaHref: string;
  ctaLabel: string;
  isOpen: boolean;
  markdown: string;
  onClose: () => void;
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur">
      <div className="w-full max-w-2xl rounded-[30px] border border-border bg-panelStrong p-6 shadow-dossier">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.28em] text-brass">
              Director update
            </div>
            <h2 className="mt-2 font-display text-3xl text-ink">
              {caseSolved ? "Case solved" : "New lead unlocked"}
            </h2>
          </div>
          <Button onClick={onClose} variant="ghost">
            Close
          </Button>
        </div>
        <div className="mt-6 rounded-[24px] border border-border bg-black/20 p-5">
          <MarkdownBlock markdown={markdown} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-brass/30 bg-brass px-5 py-2.5 text-sm font-semibold text-veil transition hover:border-brass hover:bg-[#e2bc72]"
            href={ctaHref}
            onClick={onClose}
          >
            {ctaLabel}
          </Link>
          <div className="text-sm text-mist/70">
            The evidence board has already advanced to the next state.
          </div>
        </div>
      </div>
    </div>
  );
}
