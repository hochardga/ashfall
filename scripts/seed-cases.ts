import { readFileSync } from "node:fs";
import path from "node:path";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";

loadLocalEnv();

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!convexUrl) {
  throw new Error("Missing NEXT_PUBLIC_CONVEX_URL in .env.local");
}

const client = new ConvexHttpClient(convexUrl);

const result = await client.mutation(api.seeds.seedLaunchCases, {});

console.log(
  `Seeded ${result.caseCount} cases, ${result.objectiveCount} objectives, and ${result.evidenceCount} evidence items.`,
);

function loadLocalEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  const source = readFileSync(envPath, "utf8");

  for (const line of source.split("\n")) {
    if (!line || line.startsWith("#") || !line.includes("=")) {
      continue;
    }

    const [key, ...valueParts] = line.split("=");
    process.env[key] ??= valueParts.join("=").trim();
  }
}
