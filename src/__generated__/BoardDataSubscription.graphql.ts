/**
 * @generated SignedSource<<d6b3d21e56466517a85c2e625e016b00>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type Dispatch = "AUTOMATIC" | "MANUAL";
export type ImportedActiveStage = "arch" | "merging" | "queued" | "ready" | "running";
export type ImportedMergeState = "gate" | "gated" | "merge";
export type BoardDataSubscription$variables = Record<PropertyKey, never>;
export type BoardDataSubscription$data = {
  readonly projectChanged: {
    readonly id: string;
    readonly importedAt: number | null | undefined;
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
    readonly ticketHistory: {
      readonly edges: ReadonlyArray<{
        readonly cursor: string;
        readonly node: {
          readonly __typename: "ImportedTicket";
          readonly agent?: string | null | undefined;
          readonly archNote?: string | null | undefined;
          readonly area: string;
          readonly briefPreview?: string | null | undefined;
          readonly closedAt?: number | null | undefined;
          readonly code: string;
          readonly decisionRef?: string | null | undefined;
          readonly dependencies: ReadonlyArray<{
            readonly id: string;
            readonly number: number;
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
            readonly startedAt: number | null | undefined;
          } | {
            // This will never be '%other', but we need some
            // value in case none of the concrete values match.
            readonly __typename: "%other";
          };
          readonly mergeCondition?: string | null | undefined;
          readonly mergePosition?: {
            readonly position: number;
            readonly slot: number | null | undefined;
            readonly state: ImportedMergeState | null | undefined;
          } | null | undefined;
          readonly note: string;
          readonly number: number;
          readonly pathSummary?: {
            readonly count: number;
            readonly first: string | null | undefined;
          };
          readonly priority: number;
          readonly title: string;
          readonly worktree?: string | null | undefined;
        };
      }>;
      readonly pageInfo: {
        readonly endCursor: string | null | undefined;
        readonly hasNextPage: boolean;
      };
      readonly totalCount: number;
    } | null | undefined;
    readonly tickets: ReadonlyArray<{
      readonly __typename: string;
      readonly agent?: string | null | undefined;
      readonly archNote?: string | null | undefined;
      readonly area: string;
      readonly brief?: string | null | undefined;
      readonly briefPreview?: string | null | undefined;
      readonly closedAt?: number | null | undefined;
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
        readonly startedAt: number | null | undefined;
      } | {
        // This will never be '%other', but we need some
        // value in case none of the concrete values match.
        readonly __typename: "%other";
      };
      readonly mergeCondition?: string | null | undefined;
      readonly mergePosition?: {
        readonly position: number;
        readonly slot: number | null | undefined;
        readonly state: ImportedMergeState | null | undefined;
      } | null | undefined;
      readonly note: string;
      readonly number: number;
      readonly pathSummary?: {
        readonly count: number;
        readonly first: string | null | undefined;
      };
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
    readonly " $fragmentSpreads": FragmentRefs<"BoardData_reports">;
  };
};
export type BoardDataSubscription = {
  response: BoardDataSubscription$data;
  variables: BoardDataSubscription$variables;
};

const node: ConcreteRequest = (function(){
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
  "name": "rev",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "importedAt",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "area",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "Menu",
  "kind": "LinkedField",
  "name": "menus",
  "plural": true,
  "selections": [
    (v0/*:: as any*/),
    (v1/*:: as any*/),
    (v4/*:: as any*/)
  ],
  "storageKey": null
},
v6 = [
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
v7 = {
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
      "selections": (v6/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Service",
      "kind": "LinkedField",
      "name": "merged",
      "plural": false,
      "selections": (v6/*:: as any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "number",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "code",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "title",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "priority",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "note",
  "storageKey": null
},
v14 = [
  (v0/*:: as any*/),
  (v9/*:: as any*/)
],
v15 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": (v14/*:: as any*/),
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scopes",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "quote",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "compressed",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "summary",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "day",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "reason",
  "storageKey": null
},
v22 = [
  (v21/*:: as any*/)
],
v23 = {
  "kind": "InlineFragment",
  "selections": [
    (v16/*:: as any*/),
    (v17/*:: as any*/),
    (v18/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "Decision",
      "kind": "LinkedField",
      "name": "replaces",
      "plural": true,
      "selections": (v14/*:: as any*/),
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
        (v8/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v19/*:: as any*/),
            (v20/*:: as any*/)
          ],
          "type": "ResolvedDecision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v22/*:: as any*/),
          "type": "WithdrawnDecision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v22/*:: as any*/),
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
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v29 = {
  "kind": "InlineFragment",
  "selections": (v22/*:: as any*/),
  "type": "Blocked",
  "abstractKey": null
},
v30 = {
  "kind": "InlineFragment",
  "selections": (v22/*:: as any*/),
  "type": "Canceled",
  "abstractKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "position",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v32/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v28/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "queuedAt",
      "storageKey": null
    },
    (v33/*:: as any*/),
    (v31/*:: as any*/)
  ],
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slot",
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v38 = {
  "kind": "InlineFragment",
  "selections": [
    (v37/*:: as any*/)
  ],
  "type": "Completed",
  "abstractKey": null
},
v39 = {
  "kind": "InlineFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "paths",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Task",
      "kind": "LinkedField",
      "name": "fileDependencies",
      "plural": true,
      "selections": (v14/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Decision",
      "kind": "LinkedField",
      "name": "references",
      "plural": true,
      "selections": (v14/*:: as any*/),
      "storageKey": null
    },
    (v24/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "brief",
      "storageKey": null
    },
    (v25/*:: as any*/),
    (v26/*:: as any*/),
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
        (v8/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": (v22/*:: as any*/),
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
          "selections": (v22/*:: as any*/),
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
                (v27/*:: as any*/),
                (v28/*:: as any*/)
              ],
              "storageKey": null
            }
          ],
          "type": "Running",
          "abstractKey": null
        },
        (v29/*:: as any*/),
        (v30/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v31/*:: as any*/)
          ],
          "type": "ManualMerge",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v34/*:: as any*/)
          ],
          "type": "MergeQueued",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v34/*:: as any*/),
            (v35/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "step",
              "storageKey": null
            },
            (v27/*:: as any*/)
          ],
          "type": "Verifying",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v34/*:: as any*/),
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
            (v34/*:: as any*/),
            (v36/*:: as any*/)
          ],
          "type": "Integrating",
          "abstractKey": null
        },
        (v38/*:: as any*/),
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
            (v27/*:: as any*/),
            (v32/*:: as any*/),
            (v28/*:: as any*/),
            (v37/*:: as any*/)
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
v40 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "stage",
  "storageKey": null
},
v41 = {
  "kind": "InlineFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "closedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImportedMergePosition",
      "kind": "LinkedField",
      "name": "mergePosition",
      "plural": false,
      "selections": [
        (v33/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        (v35/*:: as any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "importedPhase",
      "plural": false,
      "selections": [
        (v8/*:: as any*/),
        (v29/*:: as any*/),
        (v30/*:: as any*/),
        (v38/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v40/*:: as any*/),
            (v27/*:: as any*/)
          ],
          "type": "ImportedActive",
          "abstractKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImportedPathSummary",
      "kind": "LinkedField",
      "name": "pathSummary",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "first",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "count",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImportedTicket",
      "kind": "LinkedField",
      "name": "fileDependencies",
      "plural": true,
      "selections": (v14/*:: as any*/),
      "storageKey": null
    },
    (v24/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "briefPreview",
      "storageKey": null
    },
    (v25/*:: as any*/),
    (v26/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "decisionRef",
      "storageKey": null
    },
    (v28/*:: as any*/)
  ],
  "type": "ImportedTicket",
  "abstractKey": null
},
v42 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 80
  }
],
v43 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v44 = {
  "alias": null,
  "args": null,
  "concreteType": "PageInfo",
  "kind": "LinkedField",
  "name": "pageInfo",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "hasNextPage",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "endCursor",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v45 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "cursor",
  "storageKey": null
},
v46 = {
  "kind": "InlineFragment",
  "selections": [
    (v41/*:: as any*/)
  ],
  "type": "Ticket",
  "abstractKey": "__isTicket"
},
v47 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": [
    (v8/*:: as any*/),
    (v0/*:: as any*/),
    (v9/*:: as any*/)
  ],
  "storageKey": null
},
v48 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "kind",
  "storageKey": null
},
v49 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "at",
  "storageKey": null
},
v50 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "attempts",
  "storageKey": null
},
v51 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "median",
  "storageKey": null
},
v52 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "p90",
  "storageKey": null
},
v53 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "failed",
  "storageKey": null
},
v54 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "n",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BoardDataSubscription",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "projectChanged",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v5/*:: as any*/),
          (v7/*:: as any*/),
          {
            "alias": "tickets",
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "boardTickets",
            "plural": true,
            "selections": [
              (v8/*:: as any*/),
              (v0/*:: as any*/),
              (v9/*:: as any*/),
              (v10/*:: as any*/),
              (v11/*:: as any*/),
              (v4/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v15/*:: as any*/),
              (v23/*:: as any*/),
              (v39/*:: as any*/),
              (v41/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v42/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v43/*:: as any*/),
              (v44/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v45/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v8/*:: as any*/),
                      (v0/*:: as any*/),
                      (v9/*:: as any*/),
                      (v10/*:: as any*/),
                      (v11/*:: as any*/),
                      (v4/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v15/*:: as any*/),
                      (v46/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "ticketHistory(first:80)"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BoardData_reports"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Subscription",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BoardDataSubscription",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "projectChanged",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v5/*:: as any*/),
          (v7/*:: as any*/),
          {
            "alias": "tickets",
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "boardTickets",
            "plural": true,
            "selections": [
              (v8/*:: as any*/),
              (v0/*:: as any*/),
              (v9/*:: as any*/),
              (v10/*:: as any*/),
              (v11/*:: as any*/),
              (v4/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v47/*:: as any*/),
              (v23/*:: as any*/),
              (v39/*:: as any*/),
              {
                "kind": "TypeDiscriminator",
                "abstractKey": "__isTicket"
              },
              (v41/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v42/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v43/*:: as any*/),
              (v44/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v45/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v8/*:: as any*/),
                      (v0/*:: as any*/),
                      (v9/*:: as any*/),
                      (v10/*:: as any*/),
                      (v11/*:: as any*/),
                      (v4/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v47/*:: as any*/),
                      (v46/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "ticketHistory(first:80)"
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
                  (v10/*:: as any*/),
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
                  (v48/*:: as any*/)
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
              (v49/*:: as any*/),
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
              (v20/*:: as any*/),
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
                  (v49/*:: as any*/),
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
                  (v10/*:: as any*/),
                  (v50/*:: as any*/),
                  (v37/*:: as any*/),
                  (v21/*:: as any*/),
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
                  (v20/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "week",
                    "storageKey": null
                  },
                  (v51/*:: as any*/),
                  (v52/*:: as any*/),
                  (v53/*:: as any*/),
                  (v50/*:: as any*/)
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
                  (v48/*:: as any*/),
                  (v1/*:: as any*/),
                  (v54/*:: as any*/)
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
                  (v10/*:: as any*/),
                  (v50/*:: as any*/),
                  (v53/*:: as any*/),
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
                  (v10/*:: as any*/),
                  (v48/*:: as any*/),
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
              (v8/*:: as any*/),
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
              (v40/*:: as any*/),
              (v54/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "last",
                "storageKey": null
              },
              (v51/*:: as any*/),
              (v52/*:: as any*/)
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
              (v10/*:: as any*/),
              (v20/*:: as any*/),
              (v17/*:: as any*/),
              (v19/*:: as any*/),
              (v18/*:: as any*/),
              (v16/*:: as any*/),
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
            "name": "spec",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "6f1c2958d137b1435a031c049e131fb8",
    "id": null,
    "metadata": {},
    "name": "BoardDataSubscription",
    "operationKind": "subscription",
    "text": "subscription BoardDataSubscription {\n  projectChanged {\n    id\n    name\n    rev\n    importedAt\n    menus {\n      id\n      name\n      area\n    }\n    services {\n      dispatchd {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n      merged {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n    }\n    tickets: boardTickets {\n      __typename\n      id\n      number\n      code\n      title\n      area\n      priority\n      note\n      dependencies {\n        __typename\n        id\n        number\n      }\n      ... on Decision {\n        scopes\n        quote\n        compressed\n        replaces {\n          id\n          number\n        }\n        resolution {\n          __typename\n          ... on ResolvedDecision {\n            summary\n            day\n          }\n          ... on WithdrawnDecision {\n            reason\n          }\n          ... on PendingDecision {\n            reason\n          }\n        }\n      }\n      ... on Task {\n        paths\n        fileDependencies {\n          id\n          number\n        }\n        references {\n          id\n          number\n        }\n        agent\n        brief\n        archNote\n        mergeCondition\n        dispatch\n        events {\n          time\n          text\n        }\n        phase {\n          __typename\n          ... on Waiting {\n            reason\n          }\n          ... on Ready {\n            dispatchHold\n          }\n          ... on Reviewing {\n            reason\n          }\n          ... on Running {\n            worker {\n              startedAt\n              worktree\n            }\n          }\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on ManualMerge {\n            message\n          }\n          ... on MergeQueued {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n          }\n          ... on Verifying {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            slot\n            step\n            startedAt\n          }\n          ... on Verified {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            tree\n          }\n          ... on Integrating {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            commit\n          }\n          ... on Completed {\n            result\n          }\n          ... on Merged {\n            commit\n            mergedAt\n            startedAt\n            branch\n            worktree\n            result\n          }\n        }\n      }\n      __isTicket: __typename\n      ... on ImportedTicket {\n        closedAt\n        mergePosition {\n          position\n          state\n          slot\n        }\n        importedPhase {\n          __typename\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on Completed {\n            result\n          }\n          ... on ImportedActive {\n            stage\n            startedAt\n          }\n        }\n        pathSummary {\n          first\n          count\n        }\n        fileDependencies {\n          id\n          number\n        }\n        agent\n        briefPreview\n        archNote\n        mergeCondition\n        decisionRef\n        worktree\n      }\n    }\n    ticketHistory(first: 80) {\n      totalCount\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        cursor\n        node {\n          __typename\n          id\n          number\n          code\n          title\n          area\n          priority\n          note\n          dependencies {\n            __typename\n            id\n            number\n          }\n          ... on Ticket {\n            __isTicket: __typename\n            ... on ImportedTicket {\n              closedAt\n              mergePosition {\n                position\n                state\n                slot\n              }\n              importedPhase {\n                __typename\n                ... on Blocked {\n                  reason\n                }\n                ... on Canceled {\n                  reason\n                }\n                ... on Completed {\n                  result\n                }\n                ... on ImportedActive {\n                  stage\n                  startedAt\n                }\n              }\n              pathSummary {\n                first\n                count\n              }\n              fileDependencies {\n                id\n                number\n              }\n              agent\n              briefPreview\n              archNote\n              mergeCondition\n              decisionRef\n              worktree\n            }\n          }\n        }\n      }\n    }\n    ...BoardData_reports\n  }\n}\n\nfragment BoardData_reports on Project {\n  graph {\n    nodes {\n      code\n      layer\n      ready\n      frontier\n      ghost\n      reasons\n    }\n    edges {\n      source\n      target\n      kind\n    }\n  }\n  dashboard {\n    at\n    goal\n    hour\n    day\n    waitMedian\n    waitP90\n    gateAttempts\n    gateFailed\n    mergeAttempts\n    mergeFailed\n    hours {\n      at\n      merged\n      failures\n      peak\n      mergedCodes\n      failedCodes\n    }\n    timeline {\n      code\n      attempts\n      result\n      reason\n      gateStart\n      gateEnd\n      waitStart\n      waitEnd\n      mergeStart\n      mergeEnd\n    }\n    queues {\n      name\n      day\n      week\n      median\n      p90\n      failed\n      attempts\n    }\n    failures {\n      kind\n      name\n      n\n    }\n    retries {\n      code\n      attempts\n      failed\n      merges\n    }\n    slow {\n      code\n      kind\n      age\n    }\n  }\n  timings {\n    __typename\n    ... on GateTiming {\n      host\n    }\n    lastAt\n    tool\n    stage\n    n\n    last\n    median\n    p90\n  }\n  ledger {\n    code\n    day\n    quote\n    summary\n    compressed\n    scopes\n    refs\n    supersedes\n  }\n  spec\n}\n"
  }
};
})();

(node as any).hash = "4aca425d14d451f3a4c2c7ce14885adc";

export default node;
