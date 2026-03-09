"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function ConvexStatus() {
  const health = useQuery(api.health.status);

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm text-white/70">
      <p className="font-medium uppercase tracking-[0.2em] text-[#b89a62]">
        Convex Probe
      </p>
      <p className="mt-3 text-base text-white/90">
        {health
          ? `${health.service} responded ${health.status} at ${health.checkedAt}`
          : "Waiting for the Convex dev deployment to respond..."}
      </p>
    </div>
  );
}
