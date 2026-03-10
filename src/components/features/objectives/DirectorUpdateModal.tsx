"use client";

import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";

export function DirectorUpdateModal({
  caseSolved,
  isOpen,
  markdown,
  onContinue,
}: {
  caseSolved: boolean;
  isOpen: boolean;
  markdown?: string;
  onContinue: () => void;
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-[#12151b] p-8 shadow-2xl shadow-black/40">
        <p className="text-xs uppercase tracking-[0.32em] text-ashfall-secondary">
          Director update
        </p>
        <h2 className="mt-4 text-3xl text-ashfall-text">
          Objective closed
        </h2>
        <RichText className="mt-5" content={markdown} />
        <div className="mt-8 flex justify-end">
          <Button onClick={onContinue} size="lg">
            {caseSolved ? "Open debrief" : "Continue investigation"}
          </Button>
        </div>
      </div>
    </div>
  );
}
