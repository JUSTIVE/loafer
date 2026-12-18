// An unqualified path still covers every symbol in that file or directory.
const selector = /^([^:*?{}[\]]+\.[cm]?[jt]sx?):([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)$/;
export function scope(value) {
  const path = value.trim().replace(/^\.\//, "").replace(/\/+$/, "");
  const match = selector.exec(path);
  return match ? { file: match[1], name: match[2] } : { file: path.split(":")[0], name: null };
}
export function overlaps(a, b) {
  const x = scope(a),
    y = scope(b);
  if (x.file === y.file) return !x.name || !y.name || x.name === y.name;
  return x.file.startsWith(y.file + "/") || y.file.startsWith(x.file + "/");
}
export const splitScopes = (paths) =>
  paths
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
