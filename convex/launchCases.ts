export type LaunchCase = {
  coverImageUrl?: string;
  difficulty: "standard" | "advanced";
  evidence: Array<{
    bodyMarkdown?: string;
    evidenceType: "document" | "transcript" | "photo";
    objectiveSlug?: string;
    slug: string;
    sortOrder: number;
    title: string;
  }>;
  objectives: Array<{
    answer: string;
    directorUpdateMarkdown: string;
    order: number;
    prompt: string;
    slug: string;
    title: string;
    unlockObjectiveSlug?: string;
    unlockType: "start" | "after_objective";
  }>;
  slug: string;
  sortOrder: number;
  synopsis: string;
  title: string;
};

export const launchCases: LaunchCase[] = [
  {
    slug: "bellwether-harbor",
    title: "Bellwether Harbor",
    synopsis: `## Briefing
Three hours before dawn, the Bellwether Harbor lights dipped for ninety seconds. When power came back, one customs crate was gone, another had been relabeled, and the union whistleblower scheduled to testify at sunrise disappeared.

Your brief is simple: reconstruct the movement inside the blackout window before the harbor authority locks the yard and blames the whole thing on routine inventory drift.

### Working assumptions
- The mover had clearance or a convincing impersonation of it.
- The missing whistleblower saw the swap happen.
- Two separate evidence fragments describe the same midnight transfer in different language.`,
    difficulty: "standard",
    coverImageUrl: "/evidence/bellwether-harbor/crate-yard.svg",
    sortOrder: 1,
    objectives: [
      {
        slug: "trace-the-night-shift",
        title: "Trace the Night Shift",
        prompt:
          "The dock log and the radio fragment describe the same handler. Who moved the contraband crates during the blackout window?",
        order: 1,
        unlockType: "start",
        answer: "mara voss",
        directorUpdateMarkdown: `## Director Update
You were right to key on the overlap between the outage log and the clipped radio traffic. Mara Voss was not just present, she was directing the lane reshuffle.

That changes the case. We are no longer looking for opportunistic theft. We are looking at a controlled redirect with inside timing.`,
      },
      {
        slug: "name-the-compromised-lot",
        title: "Name the Compromised Lot",
        prompt:
          "Now isolate the shipment lot that links Mara to the falsified customs filing. Which lot number was intentionally rerouted?",
        order: 2,
        unlockType: "after_objective",
        unlockObjectiveSlug: "trace-the-night-shift",
        answer: "c 19",
        directorUpdateMarkdown: `## Director Update
Lot C-19 is the hinge. It appears in the forged customs notation, the chalk mark on the yard still, and the whistleblower's margin note.

Bellwether Harbor is solved. The blackout covered a deliberate swap, not a smuggling accident, and Mara's team was moving a protected shipment.`,
      }
    ],
    evidence: [
      {
        slug: "blackout-incident-log",
        title: "Blackout Incident Log",
        evidenceType: "document",
        sortOrder: 1,
        bodyMarkdown: `## Incident Log
00:41 - Power sag reported at Pier 4.
00:42 - Yard camera loop engaged. Manual notation: "M. Voss signed temporary movement authority."
00:43 - Crate stack B shifted to overflow lane.
00:44 - Supervisor note: "Lot C-19 should remain sealed until customs review."`,
      },
      {
        slug: "night-radio-fragment",
        title: "Night Radio Fragment 17",
        evidenceType: "transcript",
        sortOrder: 2,
        objectiveSlug: "trace-the-night-shift",
        bodyMarkdown: `## Radio Transcript
Dispatcher: Lane two is blind. Who authorized the move?

Unknown Voice: Voss did. Follow her chalk mark, not the manifest.

Dispatcher: Which stack?

Unknown Voice: The one tagged for customs hold. Move it before sunrise.`,
      },
      {
        slug: "crate-yard",
        title: "Crate Yard Still",
        evidenceType: "photo",
        sortOrder: 3,
        objectiveSlug: "trace-the-night-shift"
      },
      {
        slug: "customs-amendment",
        title: "Customs Amendment Sheet",
        evidenceType: "document",
        sortOrder: 4,
        objectiveSlug: "name-the-compromised-lot",
        bodyMarkdown: `## Amendment Sheet
Original lane: Hold Bay 6
Revised lane: Overflow 2
Approving initials: M.V.

The revision line is clipped, but the carbon transfer still shows a lot suffix ending in 19.`,
      },
      {
        slug: "whistleblower-margin-note",
        title: "Recovered Margin Note",
        evidenceType: "transcript",
        sortOrder: 5,
        objectiveSlug: "name-the-compromised-lot",
        bodyMarkdown: `## Margin Note
If they swap C-19, the whole review collapses.
Mara says the relabel buys them until inspection closes.
Do not let them move the painted crate.`,
      }
    ]
  },
  {
    slug: "glass-house",
    title: "The Glass House Brief",
    synopsis: `## Briefing
An off-record meeting inside the mayor's conservatory was supposed to stay invisible. Instead, a forged memo surfaced twelve hours later and triggered a leak investigation that now threatens the entire council transition team.

Your objective chain tracks the room of the meeting first, then identifies who planted the memo after the principals cleared out.

### What matters
- Reflections in the photo evidence line up with the witness transcript.
- The forged memo is a secondary event that happened after the real meeting ended.
- The final reveal should explain motive and opportunity, not just presence.`,
    difficulty: "advanced",
    coverImageUrl: "/evidence/glass-house/sunroom-reflection.svg",
    sortOrder: 2,
    objectives: [
      {
        slug: "locate-the-meeting-room",
        title: "Locate the Meeting Room",
        prompt:
          "The witness transcript and the reflection in the security still point to one room. Where did the off-record meeting actually happen?",
        order: 1,
        unlockType: "start",
        answer: "sunroom",
        directorUpdateMarkdown: `## Director Update
The witness never names the room directly, but the angle of the hanging ferns and the reflected skylight pattern only fit the sunroom.

Good. That gives us a fixed stage and lets us separate the true meeting from the later memo plant.`,
      },
      {
        slug: "identify-the-forger",
        title: "Identify the Forger",
        prompt:
          "Once the room is fixed, the forged memo trail narrows fast. Who planted the memo after the meeting?",
        order: 2,
        unlockType: "after_objective",
        unlockObjectiveSlug: "locate-the-meeting-room",
        answer: "elias trent",
        directorUpdateMarkdown: `## Director Update
Elias Trent is the plant. His initials appear in the draft routing footer, and he is the only aide whose exit window overlaps the burn-basket photo and the cleanup transcript.

Case closed. The leak story was bait; the memo was staged to flush out a specific rival inside the transition team.`,
      }
    ],
    evidence: [
      {
        slug: "event-staff-debrief",
        title: "Event Staff Debrief",
        evidenceType: "transcript",
        sortOrder: 1,
        bodyMarkdown: `## Staff Debrief
Witness A: I heard glass doors slide open and someone ask for the ferns to be left exactly as they were.

Witness B: The meeting was private, but the room was bright enough that anyone outside could have caught their silhouettes.`,
      },
      {
        slug: "sunroom-reflection",
        title: "Conservatory Reflection Still",
        evidenceType: "photo",
        sortOrder: 2,
        objectiveSlug: "locate-the-meeting-room"
      },
      {
        slug: "cleanup-call",
        title: "Cleanup Channel Call",
        evidenceType: "transcript",
        sortOrder: 3,
        objectiveSlug: "locate-the-meeting-room",
        bodyMarkdown: `## Cleanup Transcript
Coordinator: Which room needs reset?

Attendant: The sunroom. Papers on the cane table and ash in the brass basket.

Coordinator: Anyone still inside?

Attendant: Just Trent, gathering folders after the principals left.`,
      },
      {
        slug: "routing-footer",
        title: "Draft Routing Footer",
        evidenceType: "document",
        sortOrder: 4,
        objectiveSlug: "identify-the-forger",
        bodyMarkdown: `## Routing Footer Fragment
Prepared by: E.T.
Distribution tag: Internal strategy note
Revision stamp: 23:14

The exposed footer format does not match the official memo template used by the mayor's office.`,
      },
      {
        slug: "burn-basket",
        title: "Burn Basket Detail",
        evidenceType: "photo",
        sortOrder: 5,
        objectiveSlug: "identify-the-forger"
      }
    ]
  }
];
