/**
 * @generated SignedSource<<f1792a7976d835e44de657eb430844d2>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type Dispatch = "AUTOMATIC" | "MANUAL";
export type ImportedStage = "arch" | "blocked" | "canceled" | "done" | "merging" | "queued" | "ready" | "running";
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
    readonly reason?: string | null | undefined;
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
    readonly result?: string | null | undefined;
    readonly scopes?: ReadonlyArray<string>;
    readonly stage?: ImportedStage;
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
v6 = [
  (v0/*:: as any*/),
  (v5/*:: as any*/)
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "reason",
  "storageKey": null
},
v8 = [
  (v7/*:: as any*/)
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "paths",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "agent",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "brief",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "archNote",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mergeCondition",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "worktree",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "branch",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "concreteType": "Candidate",
  "kind": "LinkedField",
  "name": "candidate",
  "plural": false,
  "selections": [
    (v17/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    (v15/*:: as any*/),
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
    (v16/*:: as any*/)
  ],
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "commit",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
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
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "tickets",
      "plural": true,
      "selections": [
        (v4/*:: as any*/),
        (v0/*:: as any*/),
        (v5/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "code",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "title",
          "storageKey": null
        },
        (v2/*:: as any*/),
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
          "selections": (v6/*:: as any*/),
          "storageKey": null
        },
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
              "selections": (v6/*:: as any*/),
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
                  "selections": (v8/*:: as any*/),
                  "type": "WithdrawnDecision",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v8/*:: as any*/),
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
            (v9/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Task",
              "kind": "LinkedField",
              "name": "fileDependencies",
              "plural": true,
              "selections": (v6/*:: as any*/),
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Decision",
              "kind": "LinkedField",
              "name": "references",
              "plural": true,
              "selections": (v6/*:: as any*/),
              "storageKey": null
            },
            (v10/*:: as any*/),
            (v11/*:: as any*/),
            (v12/*:: as any*/),
            (v13/*:: as any*/),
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
                  "selections": (v8/*:: as any*/),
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
                  "selections": (v8/*:: as any*/),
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
                        (v14/*:: as any*/),
                        (v15/*:: as any*/)
                      ],
                      "storageKey": null
                    }
                  ],
                  "type": "Running",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v8/*:: as any*/),
                  "type": "Blocked",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": (v8/*:: as any*/),
                  "type": "Canceled",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v16/*:: as any*/)
                  ],
                  "type": "ManualMerge",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v18/*:: as any*/)
                  ],
                  "type": "MergeQueued",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v18/*:: as any*/),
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
                    (v14/*:: as any*/)
                  ],
                  "type": "Verifying",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v18/*:: as any*/),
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
                    (v18/*:: as any*/),
                    (v19/*:: as any*/)
                  ],
                  "type": "Integrating",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v20/*:: as any*/)
                  ],
                  "type": "Completed",
                  "abstractKey": null
                },
                {
                  "kind": "InlineFragment",
                  "selections": [
                    (v19/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "mergedAt",
                      "storageKey": null
                    },
                    (v14/*:: as any*/),
                    (v17/*:: as any*/),
                    (v15/*:: as any*/),
                    (v20/*:: as any*/)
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
              "kind": "ScalarField",
              "name": "stage",
              "storageKey": null
            },
            (v9/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ImportedTicket",
              "kind": "LinkedField",
              "name": "fileDependencies",
              "plural": true,
              "selections": (v6/*:: as any*/),
              "storageKey": null
            },
            (v10/*:: as any*/),
            (v11/*:: as any*/),
            (v20/*:: as any*/),
            (v7/*:: as any*/),
            (v12/*:: as any*/),
            (v13/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "decisionRef",
              "storageKey": null
            },
            (v15/*:: as any*/)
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

(node as any).hash = "ab4736c5eea541a9546d56eda012eedf";

export default node;
