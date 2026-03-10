"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RichText } from "@/components/ui/rich-text";

type EvidenceItem = {
  slug: string;
  title: string;
  evidenceType: "document" | "transcript" | "photo";
  bodyMarkdown?: string;
  fileUrl?: string | null;
};

function PhotoEvidenceViewer({ evidence }: { evidence: EvidenceItem }) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragState, setDragState] = useState<{
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null>(null);

  if (!evidence.fileUrl) {
    return (
      <EmptyState
        description="The file reference is missing for this photo. The case page stays available and the rest of the evidence remains intact."
        eyebrow="Evidence viewer"
        title="Photo unavailable"
      />
    );
  }

  return (
    <Card eyebrow="Evidence viewer" title={evidence.title}>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setZoom((value) => Math.min(value + 0.25, 2.5))} size="sm">
          Zoom in
        </Button>
        <Button
          onClick={() => setZoom((value) => Math.max(value - 0.25, 1))}
          size="sm"
          variant="secondary"
        >
          Zoom out
        </Button>
        <Button
          onClick={() => {
            setZoom(1);
            setOffset({ x: 0, y: 0 });
          }}
          size="sm"
          variant="ghost"
        >
          Reset
        </Button>
      </div>
      <div
        className="mt-5 flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/40"
        onPointerDown={(event) => {
          if (zoom <= 1) {
            return;
          }

          event.currentTarget.setPointerCapture(event.pointerId);
          setDragState({
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            baseX: offset.x,
            baseY: offset.y,
          });
        }}
        onPointerMove={(event) => {
          if (!dragState || dragState.pointerId !== event.pointerId) {
            return;
          }

          setOffset({
            x: dragState.baseX + (event.clientX - dragState.startX),
            y: dragState.baseY + (event.clientY - dragState.startY),
          });
        }}
        onPointerUp={(event) => {
          if (dragState?.pointerId === event.pointerId) {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
            setDragState(null);
          }
        }}
      >
        <Image
          alt={evidence.title}
          className="max-h-[30rem] max-w-none select-none"
          draggable={false}
          height={900}
          priority={false}
          src={evidence.fileUrl}
          style={{
            height: "auto",
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transition: dragState ? "none" : "transform 180ms ease",
            width: "auto",
          }}
          unoptimized
          width={1200}
        />
      </div>
      <p className="mt-4 text-sm text-ashfall-text-muted">
        Drag while zoomed to pan across the image. The viewer keeps the rest of
        the case screen stable even if the asset is missing.
      </p>
      <RichText className="mt-5" content={evidence.bodyMarkdown} />
    </Card>
  );
}

export function EvidenceViewer({
  evidence,
}: {
  evidence: EvidenceItem | null;
}) {
  if (!evidence) {
    return (
      <EmptyState
        description="Select a document, transcript, or photo from the evidence locker to inspect it here."
        eyebrow="Evidence viewer"
        title="Choose an evidence item"
      />
    );
  }

  if (evidence.evidenceType === "photo") {
    return <PhotoEvidenceViewer evidence={evidence} key={evidence.slug} />;
  }

  if (!evidence.bodyMarkdown) {
    return (
      <EmptyState
        description="This evidence file is missing its body content. The page remains stable so the rest of the investigation can continue."
        eyebrow="Evidence viewer"
        title="Evidence unavailable"
      />
    );
  }

  return (
    <Card eyebrow="Evidence viewer" title={evidence.title}>
      <RichText content={evidence.bodyMarkdown} />
    </Card>
  );
}
