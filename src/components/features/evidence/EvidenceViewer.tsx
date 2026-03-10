"use client";

import Image from "next/image";
import { useState } from "react";
import type { Id } from "@convex/_generated/dataModel";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { MarkdownBlock } from "@/components/ui/MarkdownBlock";
import { Skeleton } from "@/components/ui/Skeleton";

type EvidenceItem = {
  bodyMarkdown?: string;
  evidenceType: "document" | "transcript" | "photo";
  fileUrl?: string;
  id: Id<"evidenceItems">;
  slug: string;
  title: string;
};

export function EvidenceViewer({
  isLoading,
  item,
}: {
  isLoading: boolean;
  item?: EvidenceItem;
}) {
  const [zoom, setZoom] = useState(1);
  const [assetError, setAssetError] = useState(false);

  if (isLoading) {
    return (
      <Card className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-72 w-full" />
      </Card>
    );
  }

  if (!item) {
    return (
      <EmptyState
        eyebrow="Evidence viewer"
        title="No unlocked evidence selected"
        body="Choose any unlocked document, transcript, or photo from the board to inspect it here."
      />
    );
  }

  if (item.evidenceType === "photo") {
    if (!item.fileUrl || assetError) {
      return (
        <EmptyState
          eyebrow="Evidence viewer"
          title="Photo unavailable"
          body="This image asset is missing or failed to load. The case page stays stable so you can continue investigating."
        />
      );
    }

    return (
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-brass">Photo evidence</div>
            <h2 className="mt-2 font-display text-2xl text-ink">{item.title}</h2>
          </div>
          <label className="flex items-center gap-3 text-sm text-mist/80">
            Zoom
            <input
              className="accent-brass"
              max="2.5"
              min="1"
              onChange={(event) => setZoom(Number(event.target.value))}
              step="0.1"
              type="range"
              value={zoom}
            />
          </label>
        </div>
        <div className="overflow-auto rounded-[24px] border border-border bg-black/20 p-4">
          <div className="min-h-[24rem] min-w-full overflow-auto rounded-[18px] bg-black/30 p-4">
            <div
              className="relative mx-auto h-[28rem] w-[42rem] origin-top-left transition"
              style={{ transform: `scale(${zoom})` }}
            >
              <Image
                alt={item.title}
                className="rounded-[18px] object-cover"
                fill
                onError={() => setAssetError(true)}
                src={item.fileUrl}
                unoptimized
              />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div>
        <div className="text-xs uppercase tracking-[0.24em] text-brass">
          {item.evidenceType === "document" ? "Document evidence" : "Transcript evidence"}
        </div>
        <h2 className="mt-2 font-display text-2xl text-ink">{item.title}</h2>
      </div>
      {item.bodyMarkdown ? (
        <div className="rounded-[24px] border border-border bg-black/15 p-5">
          <MarkdownBlock markdown={item.bodyMarkdown} />
        </div>
      ) : (
        <EmptyState
          title="Evidence body unavailable"
          body="This evidence item exists, but its body text is missing. Continue with the rest of the case board."
        />
      )}
    </Card>
  );
}
