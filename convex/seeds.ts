import { mutation } from "./_generated/server";
import { hashAcceptedAnswers } from "./lib/investigation";

type SeedObjective = {
  slug: string;
  title: string;
  prompt: string;
  order: number;
  unlockType: "start" | "after_objective";
  unlockObjectiveSlug?: string;
  acceptedAnswers: string[];
  directorUpdateMarkdown: string;
};

type SeedEvidence = {
  slug: string;
  title: string;
  evidenceType: "document" | "transcript" | "photo";
  objectiveSlug?: string;
  bodyMarkdown?: string;
  sortOrder: number;
};

type SeedCase = {
  slug: string;
  title: string;
  synopsis: string;
  difficulty: "standard" | "advanced";
  coverImageUrl?: string;
  sortOrder: number;
  objectives: SeedObjective[];
  evidenceItems: SeedEvidence[];
};

const launchCases: SeedCase[] = [
  {
    slug: "nightglass-archive",
    title: "Nightglass Archive",
    synopsis:
      "A priceless ledger vanished during a ten-minute blackout inside the Nightglass Museum archive. Director Vale needs you to rebuild the timeline, find the breach point, and name the insider who made the theft possible before the board shutters the agency's contract.\n\nStart by comparing the staff interview against the elevator access report. The case opens when you notice one movement in the building that the curator never admits making.",
    difficulty: "standard",
    coverImageUrl: "/evidence/nightglass-lobby-camera.svg",
    sortOrder: 1,
    objectives: [
      {
        slug: "trace-the-freight-lift",
        title: "Trace the unseen exit",
        prompt:
          "What movement proves curator Mara Holt left the archive floor before the blackout?",
        order: 1,
        unlockType: "start",
        acceptedAnswers: [
          "freight elevator",
          "she took the freight elevator",
          "mara used the freight elevator",
        ],
        directorUpdateMarkdown:
          "Director Vale: Good. Holt said she never left the archive level, but the lift log puts her in motion at 9:17. That means the blackout was cover for a handoff, not the theft itself.",
      },
      {
        slug: "identify-the-breach",
        title: "Find the breach point",
        prompt:
          "Which access point allowed someone to bypass the archive lock during the blackout?",
        order: 2,
        unlockType: "after_objective",
        unlockObjectiveSlug: "trace-the-freight-lift",
        acceptedAnswers: [
          "maintenance hatch",
          "skylight maintenance hatch",
          "the maintenance hatch",
        ],
        directorUpdateMarkdown:
          "Director Vale: The hatch explains the silent entry. Whoever staged the blackout needed Holt away from the floor while a second operator came in overhead. Now we find who arranged the maintenance cover.",
      },
      {
        slug: "name-the-insider",
        title: "Name the insider",
        prompt:
          "Who inside Nightglass coordinated the theft for the outside crew?",
        order: 3,
        unlockType: "after_objective",
        unlockObjectiveSlug: "identify-the-breach",
        acceptedAnswers: ["ellis voss", "deputy curator ellis voss", "voss"],
        directorUpdateMarkdown:
          "Director Vale: Voss is our inside hand. Expense reimbursements tie him to the contractor who serviced the hatch, and Holt's movement bought him the minutes he needed. Package the file for debrief.",
      },
    ],
    evidenceItems: [
      {
        slug: "nightglass-director-brief",
        title: "Director brief",
        evidenceType: "document",
        bodyMarkdown:
          "Director Vale assembled a lean file after the Nightglass blackout.\n\n- The theft window lasted ten minutes.\n- Curator Mara Holt insists she stayed on the archive floor.\n- The museum's deputy curator handled outside maintenance scheduling that week.\n\nYour first objective is narrow: prove whether Holt's movement statement is false.",
        sortOrder: 1,
      },
      {
        slug: "nightglass-interview-holt",
        title: "Interview transcript: Mara Holt",
        evidenceType: "transcript",
        bodyMarkdown:
          "Holt: I never left the archive floor. I stayed near the east stacks until the emergency lights came on.\n\nInterviewer: No trips to the freight corridor?\n\nHolt: None. I heard the alarm, checked the door, and waited for security.",
        sortOrder: 2,
      },
      {
        slug: "nightglass-elevator-log",
        title: "Freight lift access report",
        evidenceType: "document",
        bodyMarkdown:
          "9:17 PM - Badge 14A (M. Holt) called freight elevator from Archive Level B.\n9:18 PM - Car arrived at Conservation mezzanine.\n9:24 PM - Blackout begins.\n\nOnly senior archive staff badges can call this lift after hours.",
        sortOrder: 3,
      },
      {
        slug: "nightglass-lobby-camera",
        title: "Lobby camera still",
        evidenceType: "photo",
        objectiveSlug: "trace-the-freight-lift",
        bodyMarkdown:
          "A blown-out security still from the museum lobby. The reflection in the glass catches a figure moving beneath the skylight access ladder two minutes before the blackout.",
        sortOrder: 4,
      },
      {
        slug: "nightglass-maintenance-chat",
        title: "Maintenance dispatch transcript",
        evidenceType: "transcript",
        objectiveSlug: "trace-the-freight-lift",
        bodyMarkdown:
          "Dispatcher: Access request for skylight hatch approved under deputy curator signature.\n\nTechnician: Work order says ventilation inspection.\n\nDispatcher: Logged as urgent, same-day change.",
        sortOrder: 5,
      },
      {
        slug: "nightglass-skylight-scan",
        title: "Skylight hatch scan",
        evidenceType: "photo",
        objectiveSlug: "identify-the-breach",
        bodyMarkdown:
          "Forensic sweep of the skylight ladder. Fresh graphite dust sits on the latch and the maintenance tag was clipped and replaced by hand.",
        sortOrder: 6,
      },
      {
        slug: "nightglass-expense-ledger",
        title: "Expense reimbursement ledger",
        evidenceType: "document",
        objectiveSlug: "identify-the-breach",
        bodyMarkdown:
          "Reimbursement request approved by Ellis Voss.\n\n- Emergency contractor meal stipend: 2 entries\n- After-hours vehicle transfer: 1 entry\n- Same vendor used for prior archive HVAC work",
        sortOrder: 7,
      },
    ],
  },
  {
    slug: "amber-vault",
    title: "The Amber Vault",
    synopsis:
      "A sealed biotech sample disappeared between dock intake and cold storage, and the replacement package bought the thieves just enough time to cross state lines. This file is messier, colder, and built for investigators who like supply-chain contradictions.\n\nUse the dock records to identify the decoy, then track the swap window and the buyer waiting at the far end.",
    difficulty: "advanced",
    coverImageUrl: "/evidence/amber-vault-dock-photo.svg",
    sortOrder: 2,
    objectives: [
      {
        slug: "spot-the-decoy",
        title: "Spot the decoy crate",
        prompt:
          "Which crate designation marks the package that never reached cold storage?",
        order: 1,
        unlockType: "start",
        acceptedAnswers: ["crate 6c", "6c"],
        directorUpdateMarkdown:
          "Director Vale: Crate 6C was the decoy. Good. The sample was swapped before cold storage signed for it, so the dock team's timestamps are about to matter more than the warehouse cameras.",
      },
      {
        slug: "find-the-swap-window",
        title: "Find the swap window",
        prompt:
          "Where did the swap occur between dock intake and vault storage?",
        order: 2,
        unlockType: "after_objective",
        unlockObjectiveSlug: "spot-the-decoy",
        acceptedAnswers: [
          "service corridor",
          "loading service corridor",
          "the service corridor",
        ],
        directorUpdateMarkdown:
          "Director Vale: The service corridor is the only blind span in the chain. That gives us the where. The courier ledger will give us the who on the receiving end.",
      },
      {
        slug: "name-the-buyer",
        title: "Name the buyer",
        prompt:
          "Who was waiting to receive the stolen biotech sample after the swap?",
        order: 3,
        unlockType: "after_objective",
        unlockObjectiveSlug: "find-the-swap-window",
        acceptedAnswers: ["naomi pierce", "pierce"],
        directorUpdateMarkdown:
          "Director Vale: Pierce financed the extraction and waited across the state line. That's enough to close the loop and move the vault case into debrief.",
      },
    ],
    evidenceItems: [
      {
        slug: "amber-vault-brief",
        title: "Cold-chain briefing memo",
        evidenceType: "document",
        bodyMarkdown:
          "The Amber Vault facility logged a clean intake, then discovered the core sample missing at 03:14.\n\n- Dock scanners read one extra crate that never appeared on the storage manifest.\n- The courier denies stopping inside the service corridor.\n- A shell distributor funded the rush shipment.",
        sortOrder: 1,
      },
      {
        slug: "amber-vault-manifest",
        title: "Dock intake manifest",
        evidenceType: "document",
        bodyMarkdown:
          "Intake manifest highlights:\n\n- 6A: cryo racks\n- 6B: security seals\n- 6C: medical polymer casing\n- 7A: refrigerated support kit\n\nCold storage signed for 6A, 6B, and 7A only.",
        sortOrder: 2,
      },
      {
        slug: "amber-vault-courier-call",
        title: "Courier call transcript",
        evidenceType: "transcript",
        bodyMarkdown:
          "Courier: I stayed on the marked path. Dock to elevator, nothing else.\n\nDispatcher: Then explain why your tracker paused for ninety seconds off-route.\n\nCourier: Signal drift. That's all.",
        sortOrder: 3,
      },
      {
        slug: "amber-vault-dock-photo",
        title: "Dock still",
        evidenceType: "photo",
        objectiveSlug: "spot-the-decoy",
        bodyMarkdown:
          "A wide dock still showing crate 6C loaded with a lighter frame than the others. The service corridor sign glows in the background.",
        sortOrder: 4,
      },
      {
        slug: "amber-vault-tracker-map",
        title: "Vehicle tracker map",
        evidenceType: "document",
        objectiveSlug: "spot-the-decoy",
        bodyMarkdown:
          "Tracker replay:\n\n- 02:41 AM - dock exit\n- 02:43 AM - unexplained pause in service corridor\n- 02:44 AM - cold storage threshold crossed",
        sortOrder: 5,
      },
      {
        slug: "amber-vault-crate-photo",
        title: "Recovered crate fragment",
        evidenceType: "photo",
        objectiveSlug: "find-the-swap-window",
        bodyMarkdown:
          "The recovered crate panel carries adhesive from a temporary distributor label. A partial signature strip reads N. Pierce Imports.",
        sortOrder: 6,
      },
      {
        slug: "amber-vault-ledger",
        title: "Courier ledger extract",
        evidenceType: "document",
        objectiveSlug: "find-the-swap-window",
        bodyMarkdown:
          "Transfer ledger:\n\n- Rush cash payment authorized by Naomi Pierce\n- Routing notes point to a state-line motel drop\n- Same shell distributor funded the shipment deposit",
        sortOrder: 7,
      },
    ],
  },
];

export const seedLaunchCases = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    let insertedCases = 0;
    let insertedObjectives = 0;
    let insertedEvidenceItems = 0;

    for (const seedCase of launchCases) {
      const existingCase = await ctx.db
        .query("cases")
        .withIndex("by_slug", (q) => q.eq("slug", seedCase.slug))
        .unique();

      const caseId =
        existingCase?._id ??
        (await ctx.db.insert("cases", {
          slug: seedCase.slug,
          title: seedCase.title,
          synopsis: seedCase.synopsis,
          difficulty: seedCase.difficulty,
          coverImageUrl: seedCase.coverImageUrl,
          isPublished: true,
          sortOrder: seedCase.sortOrder,
          createdAt: now,
          updatedAt: now,
        }));

      if (existingCase) {
        await ctx.db.patch(caseId, {
          title: seedCase.title,
          synopsis: seedCase.synopsis,
          difficulty: seedCase.difficulty,
          coverImageUrl: seedCase.coverImageUrl,
          isPublished: true,
          sortOrder: seedCase.sortOrder,
          updatedAt: now,
        });
      } else {
        insertedCases += 1;
      }

      const existingObjectives = await ctx.db
        .query("objectives")
        .withIndex("by_caseId_order", (q) => q.eq("caseId", caseId))
        .collect();
      const objectiveIdsBySlug = new Map(
        existingObjectives.map((objective) => [objective.slug, objective._id]),
      );

      for (const objective of seedCase.objectives) {
        const existingObjectiveId = objectiveIdsBySlug.get(objective.slug);
        const objectiveId =
          existingObjectiveId ??
          (await ctx.db.insert("objectives", {
            caseId,
            slug: objective.slug,
            title: objective.title,
            prompt: objective.prompt,
            order: objective.order,
            unlockType: objective.unlockType,
            expectedAnswerHash: hashAcceptedAnswers(objective.acceptedAnswers),
            directorUpdateMarkdown: objective.directorUpdateMarkdown,
            createdAt: now,
            updatedAt: now,
          }));

        if (existingObjectiveId) {
          await ctx.db.patch(objectiveId, {
            title: objective.title,
            prompt: objective.prompt,
            order: objective.order,
            unlockType: objective.unlockType,
            expectedAnswerHash: hashAcceptedAnswers(objective.acceptedAnswers),
            directorUpdateMarkdown: objective.directorUpdateMarkdown,
            updatedAt: now,
          });
        } else {
          insertedObjectives += 1;
        }

        objectiveIdsBySlug.set(objective.slug, objectiveId);
      }

      for (const objective of seedCase.objectives) {
        const objectiveId = objectiveIdsBySlug.get(objective.slug);
        if (!objectiveId) {
          continue;
        }

        await ctx.db.patch(objectiveId, {
          unlockObjectiveId: objective.unlockObjectiveSlug
            ? objectiveIdsBySlug.get(objective.unlockObjectiveSlug)
            : undefined,
          updatedAt: now,
        });
      }

      const existingEvidenceItems = await ctx.db
        .query("evidenceItems")
        .withIndex("by_caseId_sortOrder", (q) => q.eq("caseId", caseId))
        .collect();
      const evidenceIdsBySlug = new Map(
        existingEvidenceItems.map((item) => [item.slug, item._id]),
      );

      for (const evidenceItem of seedCase.evidenceItems) {
        const existingEvidenceId = evidenceIdsBySlug.get(evidenceItem.slug);
        const objectiveId = evidenceItem.objectiveSlug
          ? objectiveIdsBySlug.get(evidenceItem.objectiveSlug)
          : undefined;

        if (existingEvidenceId) {
          await ctx.db.patch(existingEvidenceId, {
            title: evidenceItem.title,
            evidenceType: evidenceItem.evidenceType,
            objectiveId,
            bodyMarkdown: evidenceItem.bodyMarkdown,
            sortOrder: evidenceItem.sortOrder,
            updatedAt: now,
          });
          continue;
        }

        await ctx.db.insert("evidenceItems", {
          caseId,
          objectiveId,
          slug: evidenceItem.slug,
          title: evidenceItem.title,
          evidenceType: evidenceItem.evidenceType,
          bodyMarkdown: evidenceItem.bodyMarkdown,
          sortOrder: evidenceItem.sortOrder,
          createdAt: now,
          updatedAt: now,
        });
        insertedEvidenceItems += 1;
      }
    }

    return {
      cases: launchCases.length,
      insertedCases,
      insertedObjectives,
      insertedEvidenceItems,
    };
  },
});
