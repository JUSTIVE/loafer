/**
 * @generated SignedSource<<cfc9c8197b09e636764fe0a18902109f>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type Dispatch = "AUTOMATIC" | "MANUAL";
export type ImportedActiveStage = "arch" | "merging" | "queued" | "ready" | "running";
export type LinkKind = "DEPENDENCY" | "FILE";
import { FragmentRefs } from "relay-runtime";
export type BoardData_project$data = {
  readonly dashboard: {
    readonly at: number;
    readonly day: number;
    readonly failures: ReadonlyArray<{
      readonly kind: string;
      readonly n: number;
      readonly name: string;
    }>;
    readonly gateAttempts: number;
    readonly gateFailed: number;
    readonly goal: number;
    readonly hour: number;
    readonly hours: ReadonlyArray<{
      readonly at: number;
      readonly failedCodes: ReadonlyArray<string>;
      readonly failures: number;
      readonly merged: number;
      readonly mergedCodes: ReadonlyArray<string>;
      readonly peak: number | null | undefined;
    }>;
    readonly mergeAttempts: number;
    readonly mergeFailed: number;
    readonly queues: ReadonlyArray<{
      readonly attempts: number;
      readonly day: number;
      readonly failed: number;
      readonly median: number | null | undefined;
      readonly name: string;
      readonly p90: number | null | undefined;
      readonly week: number;
    }>;
    readonly retries: ReadonlyArray<{
      readonly attempts: number;
      readonly code: string;
      readonly failed: number;
      readonly merges: number;
    }>;
    readonly slow: ReadonlyArray<{
      readonly age: number;
      readonly code: string;
      readonly kind: string;
    }>;
    readonly timeline: ReadonlyArray<{
      readonly attempts: number;
      readonly code: string;
      readonly gateEnd: number | null | undefined;
      readonly gateStart: number | null | undefined;
      readonly mergeEnd: number | null | undefined;
      readonly mergeStart: number | null | undefined;
      readonly reason: string | null | undefined;
      readonly result: string;
      readonly waitEnd: number | null | undefined;
      readonly waitStart: number | null | undefined;
    }>;
    readonly waitMedian: number | null | undefined;
    readonly waitP90: number | null | undefined;
  } | null | undefined;
  readonly graph: {
    readonly edges: ReadonlyArray<{
      readonly kind: LinkKind;
      readonly source: string;
      readonly target: string;
    }>;
    readonly nodes: ReadonlyArray<{
      readonly code: string;
      readonly frontier: number | null | undefined;
      readonly ghost: string | null | undefined;
      readonly layer: number;
      readonly ready: boolean;
      readonly reasons: ReadonlyArray<string>;
    }>;
  } | null | undefined;
  readonly id: string;
  readonly importedAt: number | null | undefined;
  readonly ledger: ReadonlyArray<{
    readonly code: string;
    readonly compressed: boolean;
    readonly day: string;
    readonly quote: string;
    readonly refs: ReadonlyArray<string>;
    readonly scopes: ReadonlyArray<string>;
    readonly summary: string;
    readonly supersedes: ReadonlyArray<string>;
  }>;
  readonly menus: ReadonlyArray<{
    readonly area: string;
    readonly id: string;
    readonly name: string;
  }>;
  readonly name: string;
  readonly rev: number;
  readonly services: {
    readonly dispatchd: {
      readonly autoMerge: boolean;
      readonly base: string | null | undefined;
      readonly error: string | null | undefined;
      readonly lastRun: number | null | undefined;
      readonly max: number;
      readonly online: boolean;
      readonly paused: boolean;
      readonly slots: number | null | undefined;
      readonly unavailable: string | null | undefined;
    };
    readonly merged: {
      readonly autoMerge: boolean;
      readonly base: string | null | undefined;
      readonly error: string | null | undefined;
      readonly lastRun: number | null | undefined;
      readonly max: number;
      readonly online: boolean;
      readonly paused: boolean;
      readonly slots: number | null | undefined;
      readonly unavailable: string | null | undefined;
    };
  } | null | undefined;
  readonly spec: string | null | undefined;
  readonly tickets: ReadonlyArray<{
    readonly __typename: string;
    readonly agent?: string | null | undefined;
    readonly archNote?: string | null | undefined;
    readonly area: string;
    readonly brief?: string | null | undefined;
    readonly code: string;
    readonly compressed?: boolean;
    readonly decisionRef?: string | null | undefined;
    readonly dependencies: ReadonlyArray<{
      readonly id: string;
      readonly number: number;
    }>;
    readonly dispatch?: Dispatch;
    readonly events?: ReadonlyArray<{
      readonly text: string;
      readonly time: number;
    }>;
    readonly fileDependencies?: ReadonlyArray<{
      readonly id: string;
      readonly number: number;
    }>;
    readonly id: string;
    readonly importedPhase?: {
      readonly __typename: "Blocked";
      readonly reason: string;
    } | {
      readonly __typename: "Canceled";
      readonly reason: string;
    } | {
      readonly __typename: "Completed";
      readonly result: string | null | undefined;
    } | {
      readonly __typename: "ImportedActive";
      readonly stage: ImportedActiveStage;
    } | {
      // This will never be '%other', but we need some
      // value in case none of the concrete values match.
      readonly __typename: "%other";
    };
    readonly mergeCondition?: string | null | undefined;
    readonly note: string;
    readonly number: number;
    readonly paths?: ReadonlyArray<string>;
    readonly phase?: {
      readonly __typename: "Blocked";
      readonly reason: string;
    } | {
      readonly __typename: "Canceled";
      readonly reason: string;
    } | {
      readonly __typename: "Completed";
      readonly result: string | null | undefined;
    } | {
      readonly __typename: "Integrating";
      readonly candidate: {
        readonly branch: string;
        readonly head: string;
        readonly message: string;
        readonly position: number | null | undefined;
        readonly queuedAt: number;
        readonly worktree: string | null | undefined;
      };
      readonly commit: string;
    } | {
      readonly __typename: "ManualMerge";
      readonly message: string;
    } | {
      readonly __typename: "MergeQueued";
      readonly candidate: {
        readonly branch: string;
        readonly head: string;
        readonly message: string;
        readonly position: number | null | undefined;
        readonly queuedAt: number;
        readonly worktree: string | null | undefined;
      };
    } | {
      readonly __typename: "Merged";
      readonly branch: string;
      readonly commit: string;
      readonly mergedAt: number;
      readonly result: string | null | undefined;
      readonly startedAt: number;
      readonly worktree: string | null | undefined;
    } | {
      readonly __typename: "Ready";
      readonly dispatchHold: string | null | undefined;
    } | {
      readonly __typename: "Reviewing";
      readonly reason: string;
    } | {
      readonly __typename: "Running";
      readonly worker: {
        readonly startedAt: number;
        readonly worktree: string | null | undefined;
      } | null | undefined;
    } | {
      readonly __typename: "Verified";
      readonly candidate: {
        readonly branch: string;
        readonly head: string;
        readonly message: string;
        readonly position: number | null | undefined;
        readonly queuedAt: number;
        readonly worktree: string | null | undefined;
      };
      readonly tree: string;
    } | {
      readonly __typename: "Verifying";
      readonly candidate: {
        readonly branch: string;
        readonly head: string;
        readonly message: string;
        readonly position: number | null | undefined;
        readonly queuedAt: number;
        readonly worktree: string | null | undefined;
      };
      readonly slot: number;
      readonly startedAt: number;
      readonly step: string;
    } | {
      readonly __typename: "Waiting";
      readonly reason: string;
    } | {
      // This will never be '%other', but we need some
      // value in case none of the concrete values match.
      readonly __typename: "%other";
    };
    readonly priority: number;
    readonly quote?: string | null | undefined;
    readonly references?: ReadonlyArray<{
      readonly id: string;
      readonly number: number;
    }>;
    readonly replaces?: ReadonlyArray<{
      readonly id: string;
      readonly number: number;
    }>;
    readonly resolution?: {
      readonly __typename: "PendingDecision";
      readonly reason: string;
    } | {
      readonly __typename: "ResolvedDecision";
      readonly day: string | null | undefined;
      readonly summary: string;
    } | {
      readonly __typename: "WithdrawnDecision";
      readonly reason: string;
    } | {
      // This will never be '%other', but we need some
      // value in case none of the concrete values match.
      readonly __typename: "%other";
    };
    readonly scopes?: ReadonlyArray<string>;
    readonly title: string;
    readonly worktree?: string | null | undefined;
  }>;
  readonly timings: ReadonlyArray<{
    readonly __typename: string;
    readonly host?: string;
    readonly last: number;
    readonly lastAt: number | null | undefined;
    readonly median: number;
    readonly n: number;
    readonly p90: number;
    readonly stage: string;
    readonly tool: string;
  }>;
  readonly " $fragmentType": "BoardData_project";
};
export type BoardData_project$key = {
  readonly " $data"?: BoardData_project$data;
  readonly " $fragmentSpreads": FragmentRefs<"BoardData_project">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "code",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "kind",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "at",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "day",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "attempts",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "reason",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "median",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "p90",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "failed",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "n",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "stage",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "quote",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "summary",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "compressed",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scopes",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "area",
  "storageKey": null
},
v20 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "online",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "paused",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "max",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "slots",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "autoMerge",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "lastRun",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "error",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "base",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "unavailable",
    "storageKey": null
  }
],
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "number",
  "storageKey": null
},
v22 = [
  (v0/*:: as any*/),
  (v21/*:: as any*/)
],
v23 = [
  (v8/*:: as any*/)
],
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "paths",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "brief",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v31 = {
  "kind": "InlineFragment",
  "selections": (v23/*:: as any*/),
  "type": "Blocked",
  "abstractKey": null
},
v32 = {
  "kind": "InlineFragment",
  "selections": (v23/*:: as any*/),
  "type": "Canceled",
  "abstractKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v34/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v30/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "queuedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "position",
      "storageKey": null
    },
    (v33/*:: as any*/)
  ],
  "storageKey": null
},
v36 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "commit",
  "storageKey": null
},
v37 = {
  "kind": "InlineFragment",
  "selections": [
    (v7/*:: as any*/)
  ],
  "type": "Completed",
  "abstractKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BoardData_project",
  "selections": [
    (v0/*:: as any*/),
    (v1/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "rev",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DependencyGraph",
      "kind": "LinkedField",
      "name": "graph",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "DependencyNode",
          "kind": "LinkedField",
          "name": "nodes",
          "plural": true,
          "selections": [
            (v2/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "layer",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "ready",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "frontier",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "ghost",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "reasons",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "DependencyLink",
          "kind": "LinkedField",
          "name": "edges",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "source",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "target",
              "storageKey": null
            },
            (v3/*:: as any*/)
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "MergeDashboard",
      "kind": "LinkedField",
      "name": "dashboard",
      "plural": false,
      "selections": [
        (v4/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "goal",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "hour",
          "storageKey": null
        },
        (v5/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "waitMedian",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "waitP90",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "gateAttempts",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "gateFailed",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mergeAttempts",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mergeFailed",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ThroughputHour",
          "kind": "LinkedField",
          "name": "hours",
          "plural": true,
          "selections": [
            (v4/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "merged",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "failures",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "peak",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mergedCodes",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "failedCodes",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ExecutionSpan",
          "kind": "LinkedField",
          "name": "timeline",
          "plural": true,
          "selections": [
            (v2/*:: as any*/),
            (v6/*:: as any*/),
            (v7/*:: as any*/),
            (v8/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "gateStart",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "gateEnd",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "waitStart",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "waitEnd",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mergeStart",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mergeEnd",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "QueueStats",
          "kind": "LinkedField",
          "name": "queues",
          "plural": true,
          "selections": [
            (v1/*:: as any*/),
            (v5/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "week",
              "storageKey": null
            },
            (v9/*:: as any*/),
            (v10/*:: as any*/),
            (v11/*:: as any*/),
            (v6/*:: as any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "FailureStats",
          "kind": "LinkedField",
          "name": "failures",
          "plural": true,
          "selections": [
            (v3/*:: as any*/),
            (v1/*:: as any*/),
            (v12/*:: as any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "RetryStats",
          "kind": "LinkedField",
          "name": "retries",
          "plural": true,
          "selections": [
            (v2/*:: as any*/),
            (v6/*:: as any*/),
            (v11/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "merges",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "SlowItem",
          "kind": "LinkedField",
          "name": "slow",
          "plural": true,
          "selections": [
            (v2/*:: as any*/),
            (v3/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "age",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "timings",
      "plural": true,
      "selections": [
        (v13/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "host",
              "storageKey": null
            }
          ],
          "type": "GateTiming",
          "abstractKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "lastAt",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "tool",
          "storageKey": null
        },
        (v14/*:: as any*/),
        (v12/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "last",
          "storageKey": null
        },
        (v9/*:: as any*/),
        (v10/*:: as any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "LedgerEntry",
      "kind": "LinkedField",
      "name": "ledger",
      "plural": true,
      "selections": [
        (v2/*:: as any*/),
        (v5/*:: as any*/),
        (v15/*:: as any*/),
        (v16/*:: as any*/),
        (v17/*:: as any*/),
        (v18/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "refs",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "supersedes",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "importedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "spec",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Menu",
      "kind": "LinkedField",
      "name": "menus",
      "plural": true,
      "selections": [
        (v0/*:: as any*/),
        (v1/*:: as any*/),
        (v19/*:: as any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Services",
      "kind": "LinkedField",
      "name": "services",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Service",
          "kind": "LinkedField",
          "name": "dispatchd",
          "plural": false,
          "selections": (v20/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Service",
          "kind": "LinkedField",
          "name": "merged",
          "plural": false,
          "selections": (v20/*:: as any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "tickets",
      "plural": true,
      "selections": [
        (v13/*:: as any*/),
        (v0/*:: as any*/),
        (v21/*:: as any*/),
        (v2/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "title",
          "storageKey": null
        },
        (v19/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "priority",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "note",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": null,
          "kind": "LinkedField",
          "name": "dependencies",
          "plural": true,
          "selections": (v22/*:: as any*/),
          "storageKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v18/*:: as any*/),
            (v15/*:: as any*/),
            (v17/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Decision",
              "kind": "LinkedField",
              "name": "replaces",
              "plural": true,
              "selections": (v22/*:: as any*/),
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": null,
              "kind": "LinkedField",
              "name": "resolution",
              "plural": false,
              "selections": [
                (v13/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v16/*:: as any*/),
                    (v5/*:: as any*/)
                  ],
                  "type": "ResolvedDecision",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v23/*:: as any*/),
                  "type": "WithdrawnDecision",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v23/*:: as any*/),
                  "type": "PendingDecision",
                  "abstractKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "type": "Decision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v24/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Task",
              "kind": "LinkedField",
              "name": "fileDependencies",
              "plural": true,
              "selections": (v22/*:: as any*/),
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Decision",
              "kind": "LinkedField",
              "name": "references",
              "plural": true,
              "selections": (v22/*:: as any*/),
              "storageKey": null
            },
            (v25/*:: as any*/),
            (v26/*:: as any*/),
            (v27/*:: as any*/),
            (v28/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "dispatch",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Event",
              "kind": "LinkedField",
              "name": "events",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "time",
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "text",
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": null,
              "kind": "LinkedField",
              "name": "phase",
              "plural": false,
              "selections": [
                (v13/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": (v23/*:: as any*/),
                  "type": "Waiting",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "dispatchHold",
                      "storageKey": null
                    }
                  ],
                  "type": "Ready",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v23/*:: as any*/),
                  "type": "Reviewing",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "Worker",
                      "kind": "LinkedField",
                      "name": "worker",
                      "plural": false,
                      "selections": [
                        (v29/*:: as any*/),
                        (v30/*:: as any*/)
                      ],
                      "storageKey": null
                    }
                  ],
                  "type": "Running",
                  "abstractKey": null
                },
                (v31/*:: as any*/),
                (v32/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v33/*:: as any*/)
                  ],
                  "type": "ManualMerge",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v35/*:: as any*/)
                  ],
                  "type": "MergeQueued",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v35/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "slot",
                      "storageKey": null
                    },
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "step",
                      "storageKey": null
                    },
                    (v29/*:: as any*/)
                  ],
                  "type": "Verifying",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v35/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "tree",
                      "storageKey": null
                    }
                  ],
                  "type": "Verified",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v35/*:: as any*/),
                    (v36/*:: as any*/)
                  ],
                  "type": "Integrating",
                  "abstractKey": null
                },
                (v37/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v36/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "mergedAt",
                      "storageKey": null
                    },
                    (v29/*:: as any*/),
                    (v34/*:: as any*/),
                    (v30/*:: as any*/),
                    (v7/*:: as any*/)
                  ],
                  "type": "Merged",
                  "abstractKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "type": "Task",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": null,
              "kind": "LinkedField",
              "name": "importedPhase",
              "plural": false,
              "selections": [
                (v13/*:: as any*/),
                (v31/*:: as any*/),
                (v32/*:: as any*/),
                (v37/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v14/*:: as any*/)
                  ],
                  "type": "ImportedActive",
                  "abstractKey": null
                }
              ],
              "storageKey": null
            },
            (v24/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ImportedTicket",
              "kind": "LinkedField",
              "name": "fileDependencies",
              "plural": true,
              "selections": (v22/*:: as any*/),
              "storageKey": null
            },
            (v25/*:: as any*/),
            (v26/*:: as any*/),
            (v27/*:: as any*/),
            (v28/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "decisionRef",
              "storageKey": null
            },
            (v30/*:: as any*/)
          ],
          "type": "ImportedTicket",
          "abstractKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Project",
  "abstractKey": null
};
})();

(node as any).hash = "bbf97d351b693bcca9d00c6f06a3c8b8";

export default node;
