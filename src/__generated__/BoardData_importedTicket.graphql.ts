/**
 * @generated SignedSource<<831174e44ee7fb74ba847a0ed016455f>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ImportedActiveStage = "arch" | "merging" | "queued" | "ready" | "running";
export type ImportedMergeState = "gate" | "gated" | "merge";
import { FragmentRefs } from "relay-runtime";
export type BoardData_importedTicket$data = {
  readonly agent?: string | null | undefined;
  readonly archNote?: string | null | undefined;
  readonly briefPreview?: string | null | undefined;
  readonly closedAt?: number | null | undefined;
  readonly decisionRef?: string | null | undefined;
  readonly fileDependencies?: ReadonlyArray<{
    readonly id: string;
    readonly number: number;
  }>;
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
  readonly pathSummary?: {
    readonly count: number;
    readonly first: string | null | undefined;
  };
  readonly worktree?: string | null | undefined;
  readonly " $fragmentType": "BoardData_importedTicket";
};
export type BoardData_importedTicket$key = {
  readonly " $data"?: BoardData_importedTicket$data;
  readonly " $fragmentSpreads": FragmentRefs<"BoardData_importedTicket">;
};

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "reason",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BoardData_importedTicket",
  "selections": [
    {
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
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "position",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "state",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "slot",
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
          "name": "importedPhase",
          "plural": false,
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
              "selections": (v0/*:: as any*/),
              "type": "Blocked",
              "abstractKey": null
            },
            {
              "kind": "InlineFragment",
              "selections": (v0/*:: as any*/),
              "type": "Canceled",
              "abstractKey": null
            },
            {
              "kind": "InlineFragment",
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "result",
                  "storageKey": null
                }
              ],
              "type": "Completed",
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
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "startedAt",
                  "storageKey": null
                }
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
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "id",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "number",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "agent",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "briefPreview",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "archNote",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mergeCondition",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "decisionRef",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "worktree",
          "storageKey": null
        }
      ],
      "type": "ImportedTicket",
      "abstractKey": null
    }
  ],
  "type": "Ticket",
  "abstractKey": "__isTicket"
};
})();

(node as any).hash = "f35c1dd692baf372374d0949a81706db";

export default node;
