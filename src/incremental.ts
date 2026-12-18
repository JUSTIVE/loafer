import type { GraphQLResponse, Variables } from "relay-runtime";

type Path = ReadonlyArray<string | number>;
type Failure = { message: string };
type Pending = { id: string; path: Path; label?: string };
type Part = { id: string; data: Record<string, unknown>; errors?: Failure[] };
type Payload = {
  data?: Record<string, unknown> | null;
  errors?: Failure[];
  pending?: Pending[];
  incremental?: Part[];
  completed?: { id: string; errors?: Failure[] }[];
  hasNext?: boolean;
};

async function* lines(body: ReadableStream<Uint8Array>): AsyncGenerator<Payload> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) if (part) yield JSON.parse(part) as Payload;
    if (done) return;
  }
}

const response = (
  data: Payload["data"],
  isFinal: boolean,
  target?: { label: string; path: Path },
) => ({ data, ...target, extensions: { is_final: isFinal } }) as unknown as GraphQLResponse;

/** Translates GraphQL 17 incremental delivery into the labelled payloads Relay expects. */
export async function* execute(
  query: string,
  variables: Variables,
  signal: AbortSignal,
): AsyncGenerator<GraphQLResponse> {
  const res = await fetch("/api/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal,
  });
  if (!res.ok) throw Error((await res.json()).error || res.statusText);
  const streamed = res.headers.get("content-type")?.startsWith("application/jsonl") && res.body;
  if (!streamed) {
    const { data, errors } = (await res.json()) as Payload;
    if (errors?.length) throw Error(errors[0].message);
    yield response(data, true);
    return;
  }
  const payloads = lines(streamed);
  const first = (await payloads.next()).value as Payload | undefined;
  if (!first) throw Error("빈 응답");
  if (first.errors?.length) throw Error(first.errors[0].message);
  const targets = new Map(first.pending?.map((entry) => [entry.id, entry]));
  yield response(first.data, !first.hasNext);
  try {
    for await (const { pending, incremental, completed, hasNext } of payloads) {
      for (const entry of pending ?? []) targets.set(entry.id, entry);
      const failed = [...(incremental ?? []), ...(completed ?? [])].find((x) => x.errors?.length);
      if (failed) throw Error(failed.errors?.[0].message);
      for (const [index, part] of (incremental ?? []).entries()) {
        const { label, path } = targets.get(part.id) ?? {};
        if (label && path)
          yield response(part.data, !hasNext && index === incremental!.length - 1, { label, path });
      }
    }
  } catch (error) {
    // The initial payload is usable on its own; failing the operation would unmount the board.
    if (!signal.aborted) console.error("지연 데이터 수신 실패", error);
  }
}
