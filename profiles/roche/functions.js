import { readFileSync } from "node:fs";
import { inspectChanges } from "../../function-locks.js";
const { base, head, writes } = JSON.parse(readFileSync(0, "utf8"));
try {
  const changes = inspectChanges(process.cwd(), base, head, writes, { infer: true, strict: false });
  process.stdout.write(JSON.stringify(changes));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
