/**
 * @generated SignedSource<<847caa7729452e529ea4a91eb2d9babd>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BoardData_service$data = {
  readonly autoMerge: boolean;
  readonly base: string | null | undefined;
  readonly error: string | null | undefined;
  readonly lastRun: number | null | undefined;
  readonly max: number;
  readonly online: boolean;
  readonly paused: boolean;
  readonly slots: number | null | undefined;
  readonly unavailable: string | null | undefined;
  readonly " $fragmentType": "BoardData_service";
};
export type BoardData_service$key = {
  readonly " $data"?: BoardData_service$data;
  readonly " $fragmentSpreads": FragmentRefs<"BoardData_service">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BoardData_service",
  "selections": [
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
  "type": "Service",
  "abstractKey": null
};

(node as any).hash = "c78e01c1fa0eeb27011d84ff9c226d0e";

export default node;
