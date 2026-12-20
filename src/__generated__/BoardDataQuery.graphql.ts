/**
 * @generated SignedSource<<a9dfbb775a4fc5504c3612dc7009fc56>>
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
export type BoardDataQuery$variables = {
  key: string;
};
export type BoardDataQuery$data = {
  readonly project: {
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
  readonly projects: ReadonlyArray<{
    readonly key: string;
    readonly name: string;
  }>;
};
export type BoardDataQuery = {
  response: BoardDataQuery$data;
  variables: BoardDataQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "key"
  }
],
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
  "concreteType": "ProjectSummary",
  "kind": "LinkedField",
  "name": "projects",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "key",
      "storageKey": null
    },
    (v1/*:: as any*/)
  ],
  "storageKey": null
},
v3 = [
  {
    "kind": "Variable",
    "name": "key",
    "variableName": "key"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "rev",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "importedAt",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "area",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "Menu",
  "kind": "LinkedField",
  "name": "menus",
  "plural": true,
  "selections": [
    (v4/*:: as any*/),
    (v1/*:: as any*/),
    (v7/*:: as any*/)
  ],
  "storageKey": null
},
v9 = [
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
v10 = {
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
      "selections": (v9/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Service",
      "kind": "LinkedField",
      "name": "merged",
      "plural": false,
      "selections": (v9/*:: as any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "number",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "code",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "title",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "priority",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "note",
  "storageKey": null
},
v17 = [
  (v4/*:: as any*/),
  (v12/*:: as any*/)
],
v18 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": (v17/*:: as any*/),
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scopes",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "quote",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "compressed",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "summary",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "day",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "reason",
  "storageKey": null
},
v25 = [
  (v24/*:: as any*/)
],
v26 = {
  "kind": "InlineFragment",
  "selections": [
    (v19/*:: as any*/),
    (v20/*:: as any*/),
    (v21/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "Decision",
      "kind": "LinkedField",
      "name": "replaces",
      "plural": true,
      "selections": (v17/*:: as any*/),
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
        (v11/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v22/*:: as any*/),
            (v23/*:: as any*/)
          ],
          "type": "ResolvedDecision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v25/*:: as any*/),
          "type": "WithdrawnDecision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v25/*:: as any*/),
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
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v32 = {
  "kind": "InlineFragment",
  "selections": (v25/*:: as any*/),
  "type": "Blocked",
  "abstractKey": null
},
v33 = {
  "kind": "InlineFragment",
  "selections": (v25/*:: as any*/),
  "type": "Canceled",
  "abstractKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v36 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "position",
  "storageKey": null
},
v37 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v35/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v31/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "queuedAt",
      "storageKey": null
    },
    (v36/*:: as any*/),
    (v34/*:: as any*/)
  ],
  "storageKey": null
},
v38 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slot",
  "storageKey": null
},
v39 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "commit",
  "storageKey": null
},
v40 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v41 = {
  "kind": "InlineFragment",
  "selections": [
    (v40/*:: as any*/)
  ],
  "type": "Completed",
  "abstractKey": null
},
v42 = {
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
      "selections": (v17/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Decision",
      "kind": "LinkedField",
      "name": "references",
      "plural": true,
      "selections": (v17/*:: as any*/),
      "storageKey": null
    },
    (v27/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "brief",
      "storageKey": null
    },
    (v28/*:: as any*/),
    (v29/*:: as any*/),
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
        (v11/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": (v25/*:: as any*/),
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
          "selections": (v25/*:: as any*/),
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
                (v30/*:: as any*/),
                (v31/*:: as any*/)
              ],
              "storageKey": null
            }
          ],
          "type": "Running",
          "abstractKey": null
        },
        (v32/*:: as any*/),
        (v33/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v34/*:: as any*/)
          ],
          "type": "ManualMerge",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v37/*:: as any*/)
          ],
          "type": "MergeQueued",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v37/*:: as any*/),
            (v38/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "step",
              "storageKey": null
            },
            (v30/*:: as any*/)
          ],
          "type": "Verifying",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v37/*:: as any*/),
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
            (v37/*:: as any*/),
            (v39/*:: as any*/)
          ],
          "type": "Integrating",
          "abstractKey": null
        },
        (v41/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v39/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mergedAt",
              "storageKey": null
            },
            (v30/*:: as any*/),
            (v35/*:: as any*/),
            (v31/*:: as any*/),
            (v40/*:: as any*/)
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
v43 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "stage",
  "storageKey": null
},
v44 = {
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
        (v36/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        (v38/*:: as any*/)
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
        (v11/*:: as any*/),
        (v32/*:: as any*/),
        (v33/*:: as any*/),
        (v41/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v43/*:: as any*/),
            (v30/*:: as any*/)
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
      "selections": (v17/*:: as any*/),
      "storageKey": null
    },
    (v27/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "briefPreview",
      "storageKey": null
    },
    (v28/*:: as any*/),
    (v29/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "decisionRef",
      "storageKey": null
    },
    (v31/*:: as any*/)
  ],
  "type": "ImportedTicket",
  "abstractKey": null
},
v45 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 80
  }
],
v46 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v47 = {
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
v48 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "cursor",
  "storageKey": null
},
v49 = {
  "kind": "InlineFragment",
  "selections": [
    (v44/*:: as any*/)
  ],
  "type": "Ticket",
  "abstractKey": "__isTicket"
},
v50 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": [
    (v11/*:: as any*/),
    (v4/*:: as any*/),
    (v12/*:: as any*/)
  ],
  "storageKey": null
},
v51 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "kind",
  "storageKey": null
},
v52 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "at",
  "storageKey": null
},
v53 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "attempts",
  "storageKey": null
},
v54 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "median",
  "storageKey": null
},
v55 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "p90",
  "storageKey": null
},
v56 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "failed",
  "storageKey": null
},
v57 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "n",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BoardDataQuery",
    "selections": [
      (v2/*:: as any*/),
      {
        "alias": null,
        "args": (v3/*:: as any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v4/*:: as any*/),
          (v1/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          (v8/*:: as any*/),
          (v10/*:: as any*/),
          {
            "alias": "tickets",
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "boardTickets",
            "plural": true,
            "selections": [
              (v11/*:: as any*/),
              (v4/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v14/*:: as any*/),
              (v7/*:: as any*/),
              (v15/*:: as any*/),
              (v16/*:: as any*/),
              (v18/*:: as any*/),
              (v26/*:: as any*/),
              (v42/*:: as any*/),
              (v44/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v45/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v46/*:: as any*/),
              (v47/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v48/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v11/*:: as any*/),
                      (v4/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v14/*:: as any*/),
                      (v7/*:: as any*/),
                      (v15/*:: as any*/),
                      (v16/*:: as any*/),
                      (v18/*:: as any*/),
                      (v49/*:: as any*/)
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
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BoardData_reports"
              }
            ]
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "BoardDataQuery",
    "selections": [
      (v2/*:: as any*/),
      {
        "alias": null,
        "args": (v3/*:: as any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v4/*:: as any*/),
          (v1/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          (v8/*:: as any*/),
          (v10/*:: as any*/),
          {
            "alias": "tickets",
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "boardTickets",
            "plural": true,
            "selections": [
              (v11/*:: as any*/),
              (v4/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v14/*:: as any*/),
              (v7/*:: as any*/),
              (v15/*:: as any*/),
              (v16/*:: as any*/),
              (v50/*:: as any*/),
              (v26/*:: as any*/),
              (v42/*:: as any*/),
              {
                "kind": "TypeDiscriminator",
                "abstractKey": "__isTicket"
              },
              (v44/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v45/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v46/*:: as any*/),
              (v47/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v48/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v11/*:: as any*/),
                      (v4/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v14/*:: as any*/),
                      (v7/*:: as any*/),
                      (v15/*:: as any*/),
                      (v16/*:: as any*/),
                      (v50/*:: as any*/),
                      (v49/*:: as any*/)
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
            "if": null,
            "kind": "Defer",
            "label": "BoardDataQuery$defer$BoardData_reports",
            "selections": [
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
                      (v13/*:: as any*/),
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
                      (v51/*:: as any*/)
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
                  (v52/*:: as any*/),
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
                  (v23/*:: as any*/),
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
                      (v52/*:: as any*/),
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
                      (v13/*:: as any*/),
                      (v53/*:: as any*/),
                      (v40/*:: as any*/),
                      (v24/*:: as any*/),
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
                      (v23/*:: as any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "week",
                        "storageKey": null
                      },
                      (v54/*:: as any*/),
                      (v55/*:: as any*/),
                      (v56/*:: as any*/),
                      (v53/*:: as any*/)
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
                      (v51/*:: as any*/),
                      (v1/*:: as any*/),
                      (v57/*:: as any*/)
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
                      (v13/*:: as any*/),
                      (v53/*:: as any*/),
                      (v56/*:: as any*/),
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
                      (v13/*:: as any*/),
                      (v51/*:: as any*/),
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
                  (v11/*:: as any*/),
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
                  (v43/*:: as any*/),
                  (v57/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "last",
                    "storageKey": null
                  },
                  (v54/*:: as any*/),
                  (v55/*:: as any*/)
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
                  (v13/*:: as any*/),
                  (v23/*:: as any*/),
                  (v20/*:: as any*/),
                  (v22/*:: as any*/),
                  (v21/*:: as any*/),
                  (v19/*:: as any*/),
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
            ]
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "731e66d9b8fab253656393799e0228fd",
    "id": null,
    "metadata": {},
    "name": "BoardDataQuery",
    "operationKind": "query",
    "text": "query BoardDataQuery(\n  $key: ID!\n) {\n  projects {\n    key\n    name\n  }\n  project(key: $key) {\n    id\n    name\n    rev\n    importedAt\n    menus {\n      id\n      name\n      area\n    }\n    services {\n      dispatchd {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n      merged {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n    }\n    tickets: boardTickets {\n      __typename\n      id\n      number\n      code\n      title\n      area\n      priority\n      note\n      dependencies {\n        __typename\n        id\n        number\n      }\n      ... on Decision {\n        scopes\n        quote\n        compressed\n        replaces {\n          id\n          number\n        }\n        resolution {\n          __typename\n          ... on ResolvedDecision {\n            summary\n            day\n          }\n          ... on WithdrawnDecision {\n            reason\n          }\n          ... on PendingDecision {\n            reason\n          }\n        }\n      }\n      ... on Task {\n        paths\n        fileDependencies {\n          id\n          number\n        }\n        references {\n          id\n          number\n        }\n        agent\n        brief\n        archNote\n        mergeCondition\n        dispatch\n        events {\n          time\n          text\n        }\n        phase {\n          __typename\n          ... on Waiting {\n            reason\n          }\n          ... on Ready {\n            dispatchHold\n          }\n          ... on Reviewing {\n            reason\n          }\n          ... on Running {\n            worker {\n              startedAt\n              worktree\n            }\n          }\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on ManualMerge {\n            message\n          }\n          ... on MergeQueued {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n          }\n          ... on Verifying {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            slot\n            step\n            startedAt\n          }\n          ... on Verified {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            tree\n          }\n          ... on Integrating {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            commit\n          }\n          ... on Completed {\n            result\n          }\n          ... on Merged {\n            commit\n            mergedAt\n            startedAt\n            branch\n            worktree\n            result\n          }\n        }\n      }\n      __isTicket: __typename\n      ... on ImportedTicket {\n        closedAt\n        mergePosition {\n          position\n          state\n          slot\n        }\n        importedPhase {\n          __typename\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on Completed {\n            result\n          }\n          ... on ImportedActive {\n            stage\n            startedAt\n          }\n        }\n        pathSummary {\n          first\n          count\n        }\n        fileDependencies {\n          id\n          number\n        }\n        agent\n        briefPreview\n        archNote\n        mergeCondition\n        decisionRef\n        worktree\n      }\n    }\n    ticketHistory(first: 80) {\n      totalCount\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        cursor\n        node {\n          __typename\n          id\n          number\n          code\n          title\n          area\n          priority\n          note\n          dependencies {\n            __typename\n            id\n            number\n          }\n          ... on Ticket {\n            __isTicket: __typename\n            ... on ImportedTicket {\n              closedAt\n              mergePosition {\n                position\n                state\n                slot\n              }\n              importedPhase {\n                __typename\n                ... on Blocked {\n                  reason\n                }\n                ... on Canceled {\n                  reason\n                }\n                ... on Completed {\n                  result\n                }\n                ... on ImportedActive {\n                  stage\n                  startedAt\n                }\n              }\n              pathSummary {\n                first\n                count\n              }\n              fileDependencies {\n                id\n                number\n              }\n              agent\n              briefPreview\n              archNote\n              mergeCondition\n              decisionRef\n              worktree\n            }\n          }\n        }\n      }\n    }\n    ...BoardData_reports @defer(label: \"BoardDataQuery$defer$BoardData_reports\")\n  }\n}\n\nfragment BoardData_reports on Project {\n  graph {\n    nodes {\n      code\n      layer\n      ready\n      frontier\n      ghost\n      reasons\n    }\n    edges {\n      source\n      target\n      kind\n    }\n  }\n  dashboard {\n    at\n    goal\n    hour\n    day\n    waitMedian\n    waitP90\n    gateAttempts\n    gateFailed\n    mergeAttempts\n    mergeFailed\n    hours {\n      at\n      merged\n      failures\n      peak\n      mergedCodes\n      failedCodes\n    }\n    timeline {\n      code\n      attempts\n      result\n      reason\n      gateStart\n      gateEnd\n      waitStart\n      waitEnd\n      mergeStart\n      mergeEnd\n    }\n    queues {\n      name\n      day\n      week\n      median\n      p90\n      failed\n      attempts\n    }\n    failures {\n      kind\n      name\n      n\n    }\n    retries {\n      code\n      attempts\n      failed\n      merges\n    }\n    slow {\n      code\n      kind\n      age\n    }\n  }\n  timings {\n    __typename\n    ... on GateTiming {\n      host\n    }\n    lastAt\n    tool\n    stage\n    n\n    last\n    median\n    p90\n  }\n  ledger {\n    code\n    day\n    quote\n    summary\n    compressed\n    scopes\n    refs\n    supersedes\n  }\n  spec\n}\n"
  }
};
})();

(node as any).hash = "ba953339cc6faca67bb54ceb6819c732";

export default node;
