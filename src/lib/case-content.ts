export type BillingPlan = "monthly" | "annual";

export type CaseStatus =
  | "not_started"
  | "in_progress"
  | "ready_for_resolution"
  | "solved";

export type EvidenceType = "document" | "transcript" | "photo";

export type CaseProgressSnapshot = {
  completedObjectiveCount: number;
  status?: CaseStatus | null;
  solvedAt?: number | null;
};

export type EvidenceDefinition = {
  slug: string;
  title: string;
  evidenceType: EvidenceType;
  summary: string;
  bodyMarkdown: string;
};

export type ObjectiveDefinition = {
  slug: string;
  title: string;
  prompt: string;
  acceptedAnswers: string[];
  successFeedback: string;
  directorUpdate: string;
  evidence: EvidenceDefinition[];
};

export type CaseDefinition = {
  slug: string;
  title: string;
  synopsis: string;
  difficulty: "standard" | "premium";
  isPremium: boolean;
  previewObjectiveCount: number;
  briefingMarkdown: string;
  premiumLockCopy: string;
  objectives: ObjectiveDefinition[];
  resolution: {
    prompt: string;
    acceptedAnswers: string[];
    successFeedback: string;
    debriefTitle: string;
    debriefMarkdown: string;
  };
};

export const launchCases: CaseDefinition[] = [
  {
    slug: "nightglass-archive",
    title: "The Nightglass Archive",
    synopsis:
      "A museum archivist disappears after flagging a forged provenance note in the middle of a blackout.",
    difficulty: "standard",
    isPremium: false,
    previewObjectiveCount: 3,
    briefingMarkdown:
      "A blackout shutters the Dalewick Museum minutes after archivist Mara Voss flags a forged acquisition note. Security footage drops to static, a donor vanishes from the guest list, and the archive elevator stalls between floors. Your job is to follow the paperwork gap before the forgery becomes accepted history.",
    premiumLockCopy: "",
    objectives: [
      {
        slug: "trace-ledger-gap",
        title: "Trace the ledger gap",
        prompt:
          "Which record proves the donor file was altered after intake? Answer with the document title.",
        acceptedAnswers: ["ferry ledger", "the ferry ledger"],
        successFeedback:
          "Correct. The forged provenance note references a delivery that only appears in the ferry ledger appended two days later.",
        directorUpdate:
          "Director update: the forged note leans on a shipping trail that should not exist. Move to the intake materials and verify who handled the crate after the blackout drill.",
        evidence: [
          {
            slug: "intake-memo",
            title: "Intake Memo 14-C",
            evidenceType: "document",
            summary:
              "The original intake memo lists a sealed crate with no donor-of-record.",
            bodyMarkdown:
              "## Intake Memo 14-C\n\n- Crate logged at 18:05.\n- Courier signature smudged.\n- Donor field left blank pending finance confirmation.\n\nArchivist note: _Do not publish provenance until ferry manifest is verified._",
          },
          {
            slug: "ferry-ledger",
            title: "Harbor Ferry Ledger",
            evidenceType: "document",
            summary:
              "A later-added ledger page creates a suspicious paper trail for the crate.",
            bodyMarkdown:
              "## Harbor Ferry Ledger\n\nEntry 228 appears on paper stock that does not match the rest of the ledger.\n\n- Arrival: 20:42\n- Cargo: one cedar case\n- Recipient: 'Dalewick restoration wing'\n\nMargin note: _Filed two days after intake audit._",
          },
        ],
      },
      {
        slug: "identify-blackout-handler",
        title: "Identify the blackout handler",
        prompt:
          "Who manually released the archive elevator during the blackout? Answer with the surname.",
        acceptedAnswers: ["hale"],
        successFeedback:
          "Correct. Maintenance supervisor Hale signed the emergency release and cleared a path into the archive stacks.",
        directorUpdate:
          "Director update: Hale had the only legitimate reason to be near the stalled elevator. Cross-reference his movement with the gallery transcript before we accuse the wrong insider.",
        evidence: [
          {
            slug: "maintenance-log",
            title: "Maintenance Release Log",
            evidenceType: "document",
            summary:
              "The emergency elevator release was authorized by one supervisor.",
            bodyMarkdown:
              "## Emergency Release Log\n\n- Time: 20:16\n- Lift: Archive freight elevator\n- Override key: issued\n- Supervisor signature: **Hale**",
          },
          {
            slug: "gallery-transcript",
            title: "Gallery Floor Transcript",
            evidenceType: "transcript",
            summary:
              "Witness audio places Hale near the archive door after the lights returned.",
            bodyMarkdown:
              "## Transcript Excerpt\n\n**Guide:** We can reopen once maintenance clears the archive lift.\n\n**Visitor:** Was that Hale at the rear hall door?\n\n**Guide:** He said the donor room was still sealed.",
          },
        ],
      },
      {
        slug: "name-the-inside-job",
        title: "Name the inside job",
        prompt:
          "What was the real objective of the forgery scheme? Answer with the two-word phrase from the archivist's note.",
        acceptedAnswers: ["asset laundering"],
        successFeedback:
          "Correct. The forged provenance would have converted a stolen artifact into a museum-backed asset.",
        directorUpdate:
          "Director update: we have motive and method. Prepare the final accusation for the debrief room and tie the forged ledger to the museum's donor channel.",
        evidence: [
          {
            slug: "mara-annotation",
            title: "Mara Voss Annotation",
            evidenceType: "document",
            summary:
              "Mara's last annotation states the fraud's intended outcome in plain language.",
            bodyMarkdown:
              "## Margin Annotation\n\n'If they publish this lineage, it becomes **asset laundering** disguised as restoration philanthropy.'",
          },
        ],
      },
    ],
    resolution: {
      prompt:
        "Who orchestrated the forgery, and what was the scheme meant to accomplish? Use the format 'Name - motive'.",
      acceptedAnswers: [
        "hale - asset laundering",
        "maintenance supervisor hale - asset laundering",
      ],
      successFeedback:
        "The debrief locks in. Hale manipulated the blackout and falsified provenance to launder a stolen artifact through the museum's donor program.",
      debriefTitle: "Dalewick Case Debrief",
      debriefMarkdown:
        "Hale exploited the blackout drill, released the archive elevator, and stitched together a false harbor trail to legitimize stolen inventory. Mara Voss caught the fraud before publication, which made her the last obstacle between the forged record and a clean museum acquisition.",
    },
  },
  {
    slug: "blackwood-signal",
    title: "The Blackwood Signal",
    synopsis:
      "A dormant mountain repeater broadcasts a distress loop tied to a vanished rescue crew and a private energy fund.",
    difficulty: "premium",
    isPremium: true,
    previewObjectiveCount: 1,
    briefingMarkdown:
      "Blackwood Ridge has been radio silent for six years. At 02:11, the decommissioned repeater wakes and broadcasts a clipped distress loop with last winter's weather tags. A rescue crew disappeared on the ridge, and a private energy fund quietly bought the service road weeks later. The first signal packet is open for all investigators. The rest of the file unlocks with membership.",
    premiumLockCopy:
      "The teaser packet confirms the repeater was reactivated intentionally. Membership unlocks the service-road contracts, crew logs, and the full resolution debrief.",
    objectives: [
      {
        slug: "decode-signal-origin",
        title: "Decode the signal origin",
        prompt:
          "Which device tag identifies the repeater as the source of the loop? Answer with the tag.",
        acceptedAnswers: ["bw-r7", "bwr7"],
        successFeedback:
          "Correct. The burst signature matches repeater BW-R7, not the valley relay listed in public maintenance records.",
        directorUpdate:
          "Director update: the public maintenance file was staged. The premium archive contains the land-transfer packet and crew dispatch notes that explain why BW-R7 matters.",
        evidence: [
          {
            slug: "signal-spectrogram",
            title: "Signal Spectrogram",
            evidenceType: "photo",
            summary:
              "The spectrogram highlights the repeater tag embedded in the burst header.",
            bodyMarkdown:
              "## Spectrogram Notes\n\nA bright header spike precedes the voice loop. The embedded device tag resolves to **BW-R7**, a ridge repeater supposedly decommissioned after the last rescue attempt.",
          },
        ],
      },
      {
        slug: "follow-the-road-deed",
        title: "Follow the road deed",
        prompt:
          "Which holding company purchased the service road easement? Answer with the company name.",
        acceptedAnswers: ["cinder vale capital"],
        successFeedback:
          "Correct. Cinder Vale Capital acquired the access road through a shell transfer two weeks before the distress loop returned.",
        directorUpdate:
          "Director update: the ownership shell gives us a financing motive. Pair it with the missing crew log to connect the fund to the repeater reactivation.",
        evidence: [
          {
            slug: "service-road-deed",
            title: "Service Road Easement Transfer",
            evidenceType: "document",
            summary:
              "The easement transfer routes through a little-known energy holding company.",
            bodyMarkdown:
              "## Easement Transfer\n\nBuyer: **Cinder Vale Capital**\n\nPurpose of use: maintenance corridor and seasonal access.\n\nFiling note: beneficial ownership concealed under expedited review.",
          },
        ],
      },
      {
        slug: "pinpoint-cover-story",
        title: "Pinpoint the cover story",
        prompt:
          "What phrase in the crew log reveals the repeater work was never a rescue? Answer with the exact phrase.",
        acceptedAnswers: ["load test"],
        successFeedback:
          "Correct. The crew was ordered to perform a 'load test,' meaning the distress loop was bait for a systems trial.",
        directorUpdate:
          "Director update: we now have the operational language. Move to debrief and connect the shell company, the repeater test, and the missing crew.",
        evidence: [
          {
            slug: "crew-log",
            title: "Crew Dispatch Log",
            evidenceType: "transcript",
            summary:
              "The vanished crew's dispatch notes contradict the official rescue narrative.",
            bodyMarkdown:
              "## Dispatch Transcript\n\n**Supervisor:** This is not a sweep, it's a **load test**. Keep the ridge route closed and log everything under storm prep.\n\n**Crew Lead:** Copy. No civilian traffic on the road.",
          },
        ],
      },
    ],
    resolution: {
      prompt:
        "What is the simplest explanation for the Blackwood loop? Use the format 'Actor - objective'.",
      acceptedAnswers: [
        "cinder vale capital - staged repeater test",
        "cinder vale capital - repeater test",
      ],
      successFeedback:
        "The ridge file closes. Cinder Vale Capital staged the distress loop as cover for a covert repeater load test and buried the crew disappearance behind the rescue narrative.",
      debriefTitle: "Blackwood Ridge Debrief",
      debriefMarkdown:
        "The Blackwood loop was a manufactured distress event. Cinder Vale Capital used the ridge repeater to test remote infrastructure, restricted access through the newly purchased service road, and misdirected investigators with a false rescue story after the crew disappeared.",
    },
  },
];

const caseMap = new Map(launchCases.map((item) => [item.slug, item]));

export function getCaseDefinition(caseSlug: string) {
  return caseMap.get(caseSlug) ?? null;
}

export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesAcceptedAnswer(value: string, acceptedAnswers: string[]) {
  const normalized = normalizeAnswer(value);

  return acceptedAnswers.some(
    (acceptedAnswer) => normalizeAnswer(acceptedAnswer) === normalized,
  );
}

export function getCaseStatus(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
): CaseStatus {
  if (!progress) {
    return "not_started";
  }

  if (progress.solvedAt || progress.status === "solved") {
    return "solved";
  }

  if (progress.completedObjectiveCount >= caseDefinition.objectives.length) {
    return "ready_for_resolution";
  }

  return "in_progress";
}

export function getVisibleObjectiveCount(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  const completedObjectiveCount = progress?.completedObjectiveCount ?? 0;
  const maxObjectiveCount =
    caseDefinition.isPremium && !hasActiveSubscription
      ? caseDefinition.previewObjectiveCount
      : caseDefinition.objectives.length;

  return Math.max(
    1,
    Math.min(maxObjectiveCount, completedObjectiveCount + 1),
  );
}

export function isPremiumCaseLocked(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  if (!caseDefinition.isPremium || hasActiveSubscription) {
    return false;
  }

  return (progress?.completedObjectiveCount ?? 0) >= caseDefinition.previewObjectiveCount;
}

export function getCurrentObjective(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  const completedObjectiveCount = progress?.completedObjectiveCount ?? 0;

  if (completedObjectiveCount >= caseDefinition.objectives.length) {
    return null;
  }

  if (
    caseDefinition.isPremium &&
    !hasActiveSubscription &&
    completedObjectiveCount >= caseDefinition.previewObjectiveCount
  ) {
    return null;
  }

  return caseDefinition.objectives[completedObjectiveCount] ?? null;
}

export function getVisibleObjectives(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  const completedObjectiveCount = progress?.completedObjectiveCount ?? 0;
  const visibleObjectiveCount = getVisibleObjectiveCount(
    caseDefinition,
    progress,
    hasActiveSubscription,
  );

  return caseDefinition.objectives.slice(0, visibleObjectiveCount).map((objective, index) => ({
    ...objective,
    order: index + 1,
    state:
      index < completedObjectiveCount
        ? ("completed" as const)
        : index === completedObjectiveCount
          ? ("current" as const)
          : ("locked" as const),
  }));
}

export function getVisibleEvidence(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  return getVisibleObjectives(caseDefinition, progress, hasActiveSubscription).flatMap(
    (objective) =>
      objective.evidence.map((evidence) => ({
        ...evidence,
        objectiveTitle: objective.title,
        objectiveState: objective.state,
      })),
  );
}

export function getCaseAction(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
) {
  const status = getCaseStatus(caseDefinition, progress);

  if (status === "solved") {
    return {
      href: `/resolution/${caseDefinition.slug}`,
      label: "Review debrief",
    };
  }

  if (status === "ready_for_resolution") {
    return {
      href: `/resolution/${caseDefinition.slug}`,
      label: "Open debrief",
    };
  }

  if (status === "in_progress") {
    return {
      href: `/case/${caseDefinition.slug}`,
      label: "Resume case",
    };
  }

  return {
    href: `/case/${caseDefinition.slug}`,
    label: "Start case",
  };
}
