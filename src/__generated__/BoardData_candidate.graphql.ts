/**
 * @generated SignedSource<<a75f648c2670e10e2ecd6b017077fd7b>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BoardData_candidate$data = {
  readonly branch: string;
  readonly head: string;
  readonly message: string;
  readonly position: number | null | undefined;
  readonly queuedAt: number;
  readonly worktree: string | null | undefined;
  readonly " $fragmentType": "BoardData_candidate";
};
export type BoardData_candidate$key = {
  readonly " $data"?: BoardData_candidate$data;
  readonly " $fragmentSpreads": FragmentRefs<"BoardData_candidate">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BoardData_candidate",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "branch",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "head",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "worktree",
      "storageKey": null
    },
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
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "message",
      "storageKey": null
    }
  ],
  "type": "Candidate",
  "abstractKey": null
};

(node as any).hash = "991675c8623ddaf4722ebd86319f91b2";

export default node;
