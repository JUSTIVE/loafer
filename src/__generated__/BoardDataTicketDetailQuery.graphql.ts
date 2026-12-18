/**
 * @generated SignedSource<<0dc05533b9fdba21f10614d16003b234>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BoardDataTicketDetailQuery$variables = {
  id: string;
};
export type BoardDataTicketDetailQuery$data = {
  readonly node: {
    readonly brief?: string | null | undefined;
    readonly paths?: ReadonlyArray<string>;
  } | null | undefined;
};
export type BoardDataTicketDetailQuery = {
  response: BoardDataTicketDetailQuery$data;
  variables: BoardDataTicketDetailQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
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
      "kind": "ScalarField",
      "name": "brief",
      "storageKey": null
    }
  ],
  "type": "ImportedTicket",
  "abstractKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BoardDataTicketDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          (v2/*:: as any*/)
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
    "name": "BoardDataTicketDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "4f948248506b19e1572cf34c27a86714",
    "id": null,
    "metadata": {},
    "name": "BoardDataTicketDetailQuery",
    "operationKind": "query",
    "text": "query BoardDataTicketDetailQuery(\n  $id: ID!\n) {\n  node(id: $id) {\n    __typename\n    ... on ImportedTicket {\n      paths\n      brief\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ac8eef35b234a0ee7f2c906136827ad6";

export default node;
