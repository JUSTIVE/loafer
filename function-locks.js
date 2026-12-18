import { parse } from "@babel/parser";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { scope } from "./scopes.js";

const hash = (text) => createHash("sha256").update(text).digest("hex");
function index(file, text) {
  const { program } = parse(text, {
    sourceType: "unambiguous",
    plugins: [
      ...(/\.[cm]?tsx?$/.test(file) ? ["typescript"] : []),
      ...(/\.[jt]sx$/.test(file) ? ["jsx"] : []),
    ],
  });
  const functions = new Map();
  const outside = [];
  let cursor = 0;
  function add(name, fn) {
    if (!name || !fn?.body || scope(file + ":" + name).name !== name) return;
    if (functions.has(name)) throw Error("ambiguous function");
    const { start, end } = fn.body;
    outside.push(text.slice(cursor, start));
    functions.set(name, hash(text.slice(start, end)));
    cursor = end;
  }
  for (const statement of program.body) {
    const node = statement.declaration ?? statement;
    if (node.type === "FunctionDeclaration") add(node.id?.name, node);
    if (node.type === "VariableDeclaration")
      for (const d of node.declarations) {
        if (["ArrowFunctionExpression", "FunctionExpression"].includes(d.init?.type))
          add(d.id.name, d.init);
      }
    if (node.type === "ClassDeclaration" && node.id)
      for (const m of node.body.body) {
        if (m.type === "ClassMethod" && !m.computed && m.key.type === "Identifier")
          add(node.id.name + "." + m.key.name, m);
      }
  }
  outside.push(text.slice(cursor));
  return { functions, shape: hash(JSON.stringify([outside, [...functions.keys()]])) };
}
export function changedScopes(file, before, after) {
  if (!/\.[cm]?[jt]sx?$/.test(file)) return [file];
  try {
    const a = index(file, before),
      b = index(file, after);
    if (a.shape !== b.shape) return [file];
    const changed = [];
    for (const [name, digest] of b.functions)
      if (a.functions.get(name) !== digest) changed.push(file + ":" + name);
    return changed.length ? changed : [file];
  } catch {
    return [file];
  }
}

export function inspectChanges(cwd, base, head, allowed, { infer = false, strict = true } = {}) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  const raw = git("diff", "--raw", "--no-abbrev", "--no-renames", "-z", base, head, "--").split(
    "\0",
  );
  const locks = [];
  const declared = allowed.map((value) => {
    const parsed = scope(value);
    if (value.includes(":") && !parsed.name) throw Error("지원하지 않는 함수 범위: " + value);
    return parsed;
  });
  for (let i = 0; i < raw.length - 1; i += 2) {
    const [mode, next, oldBlob, newBlob, status] = raw[i].slice(1).split(" ");
    const file = raw[i + 1];
    const claims = declared.filter((x) => file === x.file || file.startsWith(x.file + "/"));
    const whole = claims.some((x) => !x.name);
    let changes = [file];
    if (
      (infer || (!whole && claims.length)) &&
      status === "M" &&
      mode === next &&
      mode.startsWith("100") &&
      /\.[cm]?[jt]sx?$/.test(file)
    ) {
      try {
        const read = (oid) => git("cat-file", "blob", oid);
        changes = changedScopes(file, read(oldBlob), read(newBlob));
      } catch {
        changes = [file];
      }
    }
    if (
      !whole &&
      (strict || claims.length) &&
      changes.some((key) => !claims.some((x) => x.name && x.file + ":" + x.name === key))
    )
      throw Error("허용 경로 또는 함수 밖의 변경: " + file);
    if (file.includes(":") || file.includes(",")) throw Error("잠금 범위에 사용할 수 없는 경로");
    locks.push(...changes);
  }
  if (!locks.length) throw Error("빈 변경");
  return locks;
}
