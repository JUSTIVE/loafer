/**
 * @generated SignedSource<<bdaf1abb5953362fc5b80cbbccf2b030>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type LinkKind = "DEPENDENCY" | "FILE";
import { FragmentRefs } from "relay-runtime";
export type BoardData_reports$data = {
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
      readonly age: number | null | undefined;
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
  readonly spec: string | null | undefined;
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
  readonly " $fragmentType": "BoardData_reports";
};
export type BoardData_reports$key = {
  readonly " $data"?: BoardData_reports$data;
  readonly " $fragmentSpreads": FragmentRefs<"BoardData_reports">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "code",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "kind",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "at",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "day",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "attempts",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "median",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "p90",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "failed",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "n",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BoardData_reports",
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
            (v0/*:: as any*/),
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
            (v1/*:: as any*/)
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
        (v2/*:: as any*/),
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
        (v3/*:: as any*/),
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
            (v2/*:: as any*/),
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
            (v0/*:: as any*/),
            (v4/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "result",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "reason",
              "storageKey": null
            },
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
            (v5/*:: as any*/),
            (v3/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "week",
              "storageKey": null
            },
            (v6/*:: as any*/),
            (v7/*:: as any*/),
            (v8/*:: as any*/),
            (v4/*:: as any*/)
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
            (v1/*:: as any*/),
            (v5/*:: as any*/),
            (v9/*:: as any*/)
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
            (v0/*:: as any*/),
            (v4/*:: as any*/),
            (v8/*:: as any*/),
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
            (v0/*:: as any*/),
            (v1/*:: as any*/),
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "__typename",
          "storageKey": null
        },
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
          "kind": "ScalarField",
          "name": "last",
          "storageKey": null
        },
        (v6/*:: as any*/),
        (v7/*:: as any*/)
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
        (v0/*:: as any*/),
        (v3/*:: as any*/),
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
          "name": "summary",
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
          "kind": "ScalarField",
          "name": "scopes",
          "storageKey": null
        },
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
  "type": "Project",
  "abstractKey": null
};
})();

(node as any).hash = "7c35db70bfc6b2d5e002f699a18d5c38";

export default node;
