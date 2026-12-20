/**
 * @generated SignedSource<<f97da746a2530cc33dc4e24c8955c8cd>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ActiveAction = "QUEUE" | "REQUEST_REVIEW" | "START" | "SUBMIT";
export type Dispatch = "AUTOMATIC" | "MANUAL";
export type ImportedActiveStage = "arch" | "merging" | "queued" | "ready" | "running";
export type ImportedMergeState = "gate" | "gated" | "merge";
export type TaskInput = {
  agent?: string | null | undefined;
  archNote?: string | null | undefined;
  area: string;
  brief?: string | null | undefined;
  change: TaskChange;
  dependencies: ReadonlyArray<number>;
  dispatch: Dispatch;
  id?: string | null | undefined;
  mergeCondition?: string | null | undefined;
  note: string;
  paths: ReadonlyArray<string>;
  priority: number;
  references: ReadonlyArray<number>;
  title: string;
};
export type TaskChange = {
  block?: never;
  cancel?: never;
  complete?: never;
  move: ActiveAction;
} | {
  block: string;
  cancel?: never;
  complete?: never;
  move?: never;
} | {
  block?: never;
  cancel: string;
  complete?: never;
  move?: never;
} | {
  block?: never;
  cancel?: never;
  complete: string;
  move?: never;
};
export type BoardDataTaskMutation$variables = {
  input: TaskInput;
  rev: number;
};
export type BoardDataTaskMutation$data = {
  readonly saveTask: {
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
  };
};
export type BoardDataTaskMutation = {
  response: BoardDataTaskMutation$data;
  variables: BoardDataTaskMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "rev"
},
v2 = [
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  },
  {
    "kind": "Variable",
    "name": "rev",
    "variableName": "rev"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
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
    (v3/*:: as any*/),
    (v4/*:: as any*/),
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
  (v3/*:: as any*/),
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
v19 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "reason",
    "storageKey": null
  }
],
v20 = {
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
          "selections": (v19/*:: as any*/),
          "type": "WithdrawnDecision",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v19/*:: as any*/),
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
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v26 = {
  "kind": "InlineFragment",
  "selections": (v19/*:: as any*/),
  "type": "Blocked",
  "abstractKey": null
},
v27 = {
  "kind": "InlineFragment",
  "selections": (v19/*:: as any*/),
  "type": "Canceled",
  "abstractKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "position",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v29/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v25/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "queuedAt",
      "storageKey": null
    },
    (v30/*:: as any*/),
    (v28/*:: as any*/)
  ],
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slot",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "commit",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v35 = {
  "kind": "InlineFragment",
  "selections": [
    (v34/*:: as any*/)
  ],
  "type": "Completed",
  "abstractKey": null
},
v36 = {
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
    (v21/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "brief",
      "storageKey": null
    },
    (v22/*:: as any*/),
    (v23/*:: as any*/),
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
          "selections": (v19/*:: as any*/),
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
          "selections": (v19/*:: as any*/),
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
                (v24/*:: as any*/),
                (v25/*:: as any*/)
              ],
              "storageKey": null
            }
          ],
          "type": "Running",
          "abstractKey": null
        },
        (v26/*:: as any*/),
        (v27/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v28/*:: as any*/)
          ],
          "type": "ManualMerge",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v31/*:: as any*/)
          ],
          "type": "MergeQueued",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v31/*:: as any*/),
            (v32/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "step",
              "storageKey": null
            },
            (v24/*:: as any*/)
          ],
          "type": "Verifying",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            (v31/*:: as any*/),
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
            (v31/*:: as any*/),
            (v33/*:: as any*/)
          ],
          "type": "Integrating",
          "abstractKey": null
        },
        (v35/*:: as any*/),
        {
          "kind": "InlineFragment",
          "selections": [
            (v33/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mergedAt",
              "storageKey": null
            },
            (v24/*:: as any*/),
            (v29/*:: as any*/),
            (v25/*:: as any*/),
            (v34/*:: as any*/)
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
v37 = {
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
        (v30/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        (v32/*:: as any*/)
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
        (v26/*:: as any*/),
        (v27/*:: as any*/),
        (v35/*:: as any*/),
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
            (v24/*:: as any*/)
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
    (v21/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "briefPreview",
      "storageKey": null
    },
    (v22/*:: as any*/),
    (v23/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "decisionRef",
      "storageKey": null
    },
    (v25/*:: as any*/)
  ],
  "type": "ImportedTicket",
  "abstractKey": null
},
v38 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 80
  }
],
v39 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v40 = {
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
v41 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "cursor",
  "storageKey": null
},
v42 = {
  "kind": "InlineFragment",
  "selections": [
    (v37/*:: as any*/)
  ],
  "type": "Ticket",
  "abstractKey": "__isTicket"
},
v43 = {
  "alias": null,
  "args": null,
  "concreteType": null,
  "kind": "LinkedField",
  "name": "dependencies",
  "plural": true,
  "selections": [
    (v11/*:: as any*/),
    (v3/*:: as any*/),
    (v12/*:: as any*/)
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BoardDataTaskMutation",
    "selections": [
      {
        "alias": null,
        "args": (v2/*:: as any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "saveTask",
        "plural": false,
        "selections": [
          (v3/*:: as any*/),
          (v4/*:: as any*/),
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
              (v3/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v14/*:: as any*/),
              (v7/*:: as any*/),
              (v15/*:: as any*/),
              (v16/*:: as any*/),
              (v18/*:: as any*/),
              (v20/*:: as any*/),
              (v36/*:: as any*/),
              (v37/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v38/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v39/*:: as any*/),
              (v40/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v41/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v11/*:: as any*/),
                      (v3/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v14/*:: as any*/),
                      (v7/*:: as any*/),
                      (v15/*:: as any*/),
                      (v16/*:: as any*/),
                      (v18/*:: as any*/),
                      (v42/*:: as any*/)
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
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*:: as any*/),
      (v0/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "BoardDataTaskMutation",
    "selections": [
      {
        "alias": null,
        "args": (v2/*:: as any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "saveTask",
        "plural": false,
        "selections": [
          (v3/*:: as any*/),
          (v4/*:: as any*/),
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
              (v3/*:: as any*/),
              (v12/*:: as any*/),
              (v13/*:: as any*/),
              (v14/*:: as any*/),
              (v7/*:: as any*/),
              (v15/*:: as any*/),
              (v16/*:: as any*/),
              (v43/*:: as any*/),
              (v20/*:: as any*/),
              (v36/*:: as any*/),
              {
                "kind": "TypeDiscriminator",
                "abstractKey": "__isTicket"
              },
              (v37/*:: as any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v38/*:: as any*/),
            "concreteType": "TicketHistoryConnection",
            "kind": "LinkedField",
            "name": "ticketHistory",
            "plural": false,
            "selections": [
              (v39/*:: as any*/),
              (v40/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "TicketHistoryEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  (v41/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImportedTicket",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v11/*:: as any*/),
                      (v3/*:: as any*/),
                      (v12/*:: as any*/),
                      (v13/*:: as any*/),
                      (v14/*:: as any*/),
                      (v7/*:: as any*/),
                      (v15/*:: as any*/),
                      (v16/*:: as any*/),
                      (v43/*:: as any*/),
                      (v42/*:: as any*/)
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "8fac1222b707f93002488337fae286a5",
    "id": null,
    "metadata": {},
    "name": "BoardDataTaskMutation",
    "operationKind": "mutation",
    "text": "mutation BoardDataTaskMutation(\n  $rev: Int!\n  $input: TaskInput!\n) {\n  saveTask(rev: $rev, input: $input) {\n    id\n    name\n    rev\n    importedAt\n    menus {\n      id\n      name\n      area\n    }\n    services {\n      dispatchd {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n      merged {\n        online\n        paused\n        max\n        slots\n        autoMerge\n        lastRun\n        error\n        base\n        unavailable\n      }\n    }\n    tickets: boardTickets {\n      __typename\n      id\n      number\n      code\n      title\n      area\n      priority\n      note\n      dependencies {\n        __typename\n        id\n        number\n      }\n      ... on Decision {\n        scopes\n        quote\n        compressed\n        replaces {\n          id\n          number\n        }\n        resolution {\n          __typename\n          ... on ResolvedDecision {\n            summary\n            day\n          }\n          ... on WithdrawnDecision {\n            reason\n          }\n          ... on PendingDecision {\n            reason\n          }\n        }\n      }\n      ... on Task {\n        paths\n        fileDependencies {\n          id\n          number\n        }\n        references {\n          id\n          number\n        }\n        agent\n        brief\n        archNote\n        mergeCondition\n        dispatch\n        events {\n          time\n          text\n        }\n        phase {\n          __typename\n          ... on Waiting {\n            reason\n          }\n          ... on Ready {\n            dispatchHold\n          }\n          ... on Reviewing {\n            reason\n          }\n          ... on Running {\n            worker {\n              startedAt\n              worktree\n            }\n          }\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on ManualMerge {\n            message\n          }\n          ... on MergeQueued {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n          }\n          ... on Verifying {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            slot\n            step\n            startedAt\n          }\n          ... on Verified {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            tree\n          }\n          ... on Integrating {\n            candidate {\n              branch\n              head\n              worktree\n              queuedAt\n              position\n              message\n            }\n            commit\n          }\n          ... on Completed {\n            result\n          }\n          ... on Merged {\n            commit\n            mergedAt\n            startedAt\n            branch\n            worktree\n            result\n          }\n        }\n      }\n      __isTicket: __typename\n      ... on ImportedTicket {\n        closedAt\n        mergePosition {\n          position\n          state\n          slot\n        }\n        importedPhase {\n          __typename\n          ... on Blocked {\n            reason\n          }\n          ... on Canceled {\n            reason\n          }\n          ... on Completed {\n            result\n          }\n          ... on ImportedActive {\n            stage\n            startedAt\n          }\n        }\n        pathSummary {\n          first\n          count\n        }\n        fileDependencies {\n          id\n          number\n        }\n        agent\n        briefPreview\n        archNote\n        mergeCondition\n        decisionRef\n        worktree\n      }\n    }\n    ticketHistory(first: 80) {\n      totalCount\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        cursor\n        node {\n          __typename\n          id\n          number\n          code\n          title\n          area\n          priority\n          note\n          dependencies {\n            __typename\n            id\n            number\n          }\n          ... on Ticket {\n            __isTicket: __typename\n            ... on ImportedTicket {\n              closedAt\n              mergePosition {\n                position\n                state\n                slot\n              }\n              importedPhase {\n                __typename\n                ... on Blocked {\n                  reason\n                }\n                ... on Canceled {\n                  reason\n                }\n                ... on Completed {\n                  result\n                }\n                ... on ImportedActive {\n                  stage\n                  startedAt\n                }\n              }\n              pathSummary {\n                first\n                count\n              }\n              fileDependencies {\n                id\n                number\n              }\n              agent\n              briefPreview\n              archNote\n              mergeCondition\n              decisionRef\n              worktree\n            }\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "23547cd5e9a67170808e40d37bc72033";

export default node;
