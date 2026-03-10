import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

async function main() {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!convexUrl) {
    throw new Error("Missing NEXT_PUBLIC_CONVEX_URL");
  }

  const client = new ConvexHttpClient(convexUrl);
  const result = await client.mutation(api.seeds.seedLaunchCases, {});

  console.info(
    [
      `Seeded ${result.cases} launch cases.`,
      `${result.insertedCases} new cases.`,
      `${result.insertedObjectives} new objectives.`,
      `${result.insertedEvidenceItems} new evidence items.`,
    ].join(" "),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
