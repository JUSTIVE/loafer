/**
 * @generated SignedSource<<713a2f1c4ec2c14d11dba8cbe7f4bbb8>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type Dispatch = "AUTOMATIC" | "MANUAL";
export type ImportedActiveStage = "arch" | "merging" | "queued" | "ready" | "running";
export type ImportedMergeState = "gate" | "gated" | "merge";
import { FragmentRefs } from "relay-runtime";
export type BoardData_project$data = {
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
  "name": "area",
  "storageKey": null
},
v3 = [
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
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "number",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "code",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "title",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "priority",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "note",
  "storageKey": null
},
v10 = [
  (v0/*:: as any*/),
  (v5/*:: as any*/)
],
v11 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": (v10/*:: as any*/),
  "storageKey": null
},
v12 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "reason",
    "storageKey": null
  }
],
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v18 = {
  "kind": "InlineFragment",
  "selections": (v12/*:: as any*/),
  "type": "Blocked",
  "abstractKey": null
},
v19 = {
  "kind": "InlineFragment",
  "selections": (v12/*:: as any*/),
  "type": "Canceled",
  "abstractKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "position",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v21/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v17/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "queuedAt",
      "storageKey": null
    },
    (v22/*:: as any*/),
    (v20/*:: as any*/)
  ],
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slot",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "commit",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v27 = {
  "kind": "InlineFragment",
  "selections": [
    (v26/*:: as any*/)
  ],
  "type": "Completed",
  "abstractKey": null
},
v28 = {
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
        (v22/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        (v24/*:: as any*/)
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
        (v4/*:: as any*/),
        (v18/*:: as any*/),
        (v19/*:: as any*/),
        (v27/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "stage",
              "storageKey": null
            },
            (v16/*:: as any*/)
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
      "selections": (v10/*:: as any*/),
      "storageKey": null
    },
    (v13/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "briefPreview",
      "storageKey": null
    },
    (v14/*:: as any*/),
    (v15/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "decisionRef",
      "storageKey": null
    },
    (v17/*:: as any*/)
  ],
  "type": "ImportedTicket",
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
      "kind": "ScalarField",
      "name": "importedAt",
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
        (v2/*:: as any*/)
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
          "selections": (v3/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Service",
          "kind": "LinkedField",
          "name": "merged",
          "plural": false,
          "selections": (v3/*:: as any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": "tickets",
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "boardTickets",
      "plural": true,
      "selections": [
        (v4/*:: as any*/),
        (v0/*:: as any*/),
        (v5/*:: as any*/),
        (v6/*:: as any*/),
        (v7/*:: as any*/),
        (v2/*:: as any*/),
        (v8/*:: as any*/),
        (v9/*:: as any*/),
        (v11/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "scopes",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "quote",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "compressed",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Decision",
              "kind": "LinkedField",
              "name": "replaces",
              "plural": true,
              "selections": (v10/*:: as any*/),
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
                (v4/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "summary",
                      "storageKey": null
                    },
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "day",
                      "storageKey": null
                    }
                  ],
                  "type": "ResolvedDecision",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v12/*:: as any*/),
                  "type": "WithdrawnDecision",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v12/*:: as any*/),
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
              "selections": (v10/*:: as any*/),
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Decision",
              "kind": "LinkedField",
              "name": "references",
              "plural": true,
              "selections": (v10/*:: as any*/),
              "storageKey": null
            },
            (v13/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "brief",
              "storageKey": null
            },
            (v14/*:: as any*/),
            (v15/*:: as any*/),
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
                (v4/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": (v12/*:: as any*/),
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
                  "selections": (v12/*:: as any*/),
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
                        (v16/*:: as any*/),
                        (v17/*:: as any*/)
                      ],
                      "storageKey": null
                    }
                  ],
                  "type": "Running",
                  "abstractKey": null
                },
                (v18/*:: as any*/),
                (v19/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v20/*:: as any*/)
                  ],
                  "type": "ManualMerge",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v23/*:: as any*/)
                  ],
                  "type": "MergeQueued",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v23/*:: as any*/),
                    (v24/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "step",
                      "storageKey": null
                    },
                    (v16/*:: as any*/)
                  ],
                  "type": "Verifying",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v23/*:: as any*/),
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
                    (v23/*:: as any*/),
                    (v25/*:: as any*/)
                  ],
                  "type": "Integrating",
                  "abstractKey": null
                },
                (v27/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v25/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "mergedAt",
                      "storageKey": null
                    },
                    (v16/*:: as any*/),
                    (v21/*:: as any*/),
                    (v17/*:: as any*/),
                    (v26/*:: as any*/)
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
        (v28/*:: as any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "first",
          "value": 80
        }
      ],
      "concreteType": "TicketHistoryConnection",
      "kind": "LinkedField",
      "name": "ticketHistory",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        },
        {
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
        {
          "alias": null,
          "args": null,
          "concreteType": "TicketHistoryEdge",
          "kind": "LinkedField",
          "name": "edges",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "cursor",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "ImportedTicket",
              "kind": "LinkedField",
              "name": "node",
              "plural": false,
              "selections": [
                (v4/*:: as any*/),
                (v0/*:: as any*/),
                (v5/*:: as any*/),
                (v6/*:: as any*/),
                (v7/*:: as any*/),
                (v2/*:: as any*/),
                (v8/*:: as any*/),
                (v9/*:: as any*/),
                (v11/*:: as any*/),
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v28/*:: as any*/)
                  ],
                  "type": "Ticket",
                  "abstractKey": "__isTicket"
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "ticketHistory(first:80)"
    }
  ],
  "type": "Project",
  "abstractKey": null
};
})();

(node as any).hash = "299cd57115c361e147e1a1a416626451";

export default node;
