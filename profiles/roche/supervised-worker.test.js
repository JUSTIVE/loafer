import assert from "node:assert/strict"
import { execFileSync, spawn, spawnSync } from "node:child_process"
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { setTimeout as sleep } from "node:timers/promises"

const skip = process.platform !== "darwin" && "needs sandbox-exec"

const script = (path, body) => {
  writeFileSync(path, `#!/bin/bash\n${body}`)
  chmodSync(path, 0o755)
}

const setup = ({ replies, supervisor = "claude", implement = "echo done >> work.txt; git add work.txt; git commit -qm work", astra = implement, opus = implement, hands = "deepseek" }) => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "supervised-")))
  const at = (...parts) => join(root, ...parts)
  for (const dir of ["repo/tools/queue", "queue", "wt/T-1", "wt/_logs/dispatchd", "wt/_locks", "profile/triage-work"])
    mkdirSync(at(dir), { recursive: true })
  copyFileSync(new URL("supervised-worker", import.meta.url), at("profile/supervised-worker"))
  mkdirSync(at("profile/search-bin"))
  copyFileSync(new URL("search-bin/grep", import.meta.url), at("profile/search-bin/grep"))
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: at("wt/T-1") })
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "base"], { cwd: at("wt/T-1") })
  writeFileSync(at("queue/status"), "running")
  writeFileSync(at("queue/calls"), "")
  script(
    at("repo/tools/queue/q"),
    `cd "$Q_QUEUE_DIR"
case $1 in
  show) echo "status: $(cat status)" ;;
  submit) echo submit >> calls; [[ -e reject ]] && { rm reject; echo "scope error"; exit 1; }; echo merging > status ;;
  retry-provider) echo "retry-provider $2" >> calls; echo queued > status ;;
  block) echo "block $4" >> calls; echo blocked > status ;;
esac`,
  )
  replies.forEach((reply, i) => writeFileSync(at(`queue/reply-${i + 1}`), reply))
  script(
    at("codex"),
    `[[ "$*" == *gpt-6.3-astra* ]] || exit 2
[[ "$*" != *'model_reasoning_effort="low"'* ]] || exec "${at("astra")}" "\${@: -1}"
while [[ "$1" != --output-last-message && $# -gt 0 ]]; do shift; done
out=$2
n=$(($(cat "$Q_QUEUE_DIR/n" 2>/dev/null || echo 0) + 1)); echo $n > "$Q_QUEUE_DIR/n"
cat > "$Q_QUEUE_DIR/prompt-$n"
cat "$Q_QUEUE_DIR/reply-$n" | tee "$out"
! /usr/bin/grep -q "hit your" "$Q_QUEUE_DIR/reply-$n"`,
  )
  script(
    at("claude"),
    `[[ "$*" == *haiku* ]] && exit 0
[[ "$*" == *"--model opus"* ]] || exit 2
[[ "$*" != *stream-json* ]] || exec "${at("opus")}" "\${@: -1}"
n=$(($(cat "$Q_QUEUE_DIR/n" 2>/dev/null || echo 0) + 1)); echo $n > "$Q_QUEUE_DIR/n"
cat > "$Q_QUEUE_DIR/prompt-$n"
cat "$Q_QUEUE_DIR/reply-$n"
! /usr/bin/grep -q "hit your" "$Q_QUEUE_DIR/reply-$n"`,
  )
  for (const name of ["claude", "codex"]) script(at(`profile/${name}-worker`), `echo ${name}-worker`)
  writeFileSync(at("profile/supervisor"), supervisor)
  script(at("opencode"), `echo "\${@: -1}" > "$Q_QUEUE_DIR/work-prompt"; export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t\n${implement}`)
  script(at("astra"), `echo "$1" > "$ROCHE_WT_ROOT/_logs/astra-prompt"\n${astra}`)
  script(at("opus"), `echo "$1" > "$ROCHE_WT_ROOT/_logs/opus-prompt"
${opus}`)
  const env = {
    ...process.env,
    ROCHE_IMPLEMENTERS: hands,
    GIT_AUTHOR_NAME: "t",
    GIT_AUTHOR_EMAIL: "t@t",
    GIT_COMMITTER_NAME: "t",
    GIT_COMMITTER_EMAIL: "t@t",
    ROCHE_MAIN_REPO: at("repo"),
    Q_QUEUE_DIR: at("queue"),
    ROCHE_WT_ROOT: at("wt"),
    ROCHE_CLAUDE_BIN: at("claude"),
    ROCHE_CODEX_BIN: at("codex"),
    ROCHE_OPENCODE_BIN: at("opencode"),
    ROCHE_OPENCODE_RETRY_SECONDS: "0",
    ROCHE_SUPERVISE_ROUNDS: "2",
    DISPATCH_MODE: "work",
    DISPATCH_QUEUE: "web",
    DISPATCH_TICKET_ID: "T-1",
    DISPATCH_WORKTREE: at("wt/T-1"),
    DISPATCH_PROMPT: "ticket body",
  }
  const read = (path) => readFileSync(at(path), "utf8")
  const run = () => spawnSync(at("profile/supervised-worker"), { env, encoding: "utf8", cwd: at("wt/T-1") })
  return { at, env, read, run }
}

for (const supervisor of ["claude", "codex"])
test(`${supervisor} plans, DeepSeek implements, ${supervisor} reviews, then submits`, { skip }, () => {
  const t = setup({ supervisor, replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"] })
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(t.read("queue/calls"), "submit\n")
  assert.match(t.read("queue/prompt-1"), /ticket body/)
  assert.equal(existsSync(t.at("wt/_logs/dispatchd/T-1.supervise")), false)
})

test("sends review notes and rejected submissions back to the implementer", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY", "good\n**VERDICT: SUBMIT**", "good\nVERDICT: SUBMIT"] })
  writeFileSync(t.at("queue/reject"), "")
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/calls"), "submit\nsubmit\n")
  assert.match(t.read("queue/work-prompt"), /review-1\.md/)
  assert.match(t.read("wt/_logs/dispatchd/T-1.supervise.last/review-1.md"), /scope error/)
})

test("blocks instead of submitting when every review asks for rework", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY", "bad\nVERDICT: REWORK", "bad\nVERDICT: REWORK"] })
  assert.equal(t.run().status, 0)
  assert.match(t.read("queue/calls"), /^block Opus/)
})

const webTicket = (replies, lint) => {
  const t = setup({
    replies,
    implement: "echo 'let  a' > web/a.ts; date +%N >> web/b.ts; git add web/a.ts web/b.ts; git commit -qm work",
  })
  mkdirSync(t.at("wt/T-1/web/node_modules/.bin"), { recursive: true })
  mkdirSync(t.at("bin"))
  writeFileSync(t.at("wt/T-1/.gitignore"), "node_modules\n")
  writeFileSync(t.at("wt/T-1/web/package.json"), "{}")
  execFileSync("git", ["add", "."], { cwd: t.at("wt/T-1") })
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "web"], { cwd: t.at("wt/T-1") })
  execFileSync("git", ["checkout", "-qb", "wt/T-1"], { cwd: t.at("wt/T-1") })
  script(t.at("wt/T-1/web/node_modules/.bin/oxfmt"), 'for f; do tr -s " " < "$f" > "$f.tmp"; mv "$f.tmp" "$f"; done')
  script(t.at("bin/bun"), `[[ "$*" == "run lint" ]] || exit 0\n${lint}`)
  t.env.PATH = `${t.at("bin")}:${t.env.PATH}`
  return t
}

test("commits formatting before the review", { skip }, () => {
  const t = webTicket(["plan\nVERDICT: READY", "VERDICT: SUBMIT"], "exit 0")
  const result = t.run()
  assert.equal(t.read("queue/calls"), "submit\n", result.stdout + result.stderr)
  assert.equal(execFileSync("git", ["show", "HEAD:web/a.ts"], { cwd: t.at("wt/T-1"), encoding: "utf8" }), "let a\n")
})

test("returns lint errors to the implementer without spending a review", { skip }, () => {
  const t = webTicket(["plan\nVERDICT: READY", "VERDICT: SUBMIT"], 'echo "no-enum a.ts:1"; [[ -e "$Q_QUEUE_DIR/linted" ]] && exit 0; touch "$Q_QUEUE_DIR/linted"; exit 1')
  const result = t.run()
  assert.equal(t.read("queue/calls"), "submit\n", result.stdout + result.stderr)
  assert.equal(t.read("queue/n").trim(), "2")
  assert.match(t.read("queue/work-prompt"), /review-1\.md/)
})

const relatedTicket = (replies, tests) => {
  const t = webTicket(replies, "exit 0")
  mkdirSync(t.at("wt/T-1/web/tools/related"), { recursive: true })
  writeFileSync(t.at("wt/T-1/web/tools/related/test_related.ts"), "")
  execFileSync("git", ["add", "."], { cwd: t.at("wt/T-1") })
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "related"], { cwd: t.at("wt/T-1") })
  script(t.at("bin/bun"), `[[ "$*" == *test_related.ts* ]] || exit 0\necho x >> "$Q_QUEUE_DIR/tested"\n${tests}`)
  return t
}

test("returns failing related tests to the implementer without spending a review", { skip }, () => {
  const t = relatedTicket(["plan\nVERDICT: READY", "VERDICT: SUBMIT"],
    '[[ $(wc -l < "$Q_QUEUE_DIR/tested") -gt 1 ]] || { printf "\\033[31m FAIL \\033[39m a.test.ts > b\\n"; exit 1; }')
  const result = t.run()
  assert.equal(t.read("queue/calls"), "submit\n", result.stdout + result.stderr)
  assert.equal(t.read("queue/n").trim(), "2")
  assert.match(t.read("queue/work-prompt"), /review-1\.md/)
})

test("lets the review decide when the same related tests fail twice", { skip }, () => {
  const t = relatedTicket(["plan\nVERDICT: READY", "VERDICT: SUBMIT"], 'echo " FAIL  a.test.ts > b"; exit 1')
  const result = t.run()
  assert.equal(t.read("queue/calls"), "submit\n", result.stdout + result.stderr)
  assert.equal(t.read("queue/tested").trim().split("\n").length, 2)
})

test("never submits uncommitted changes", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "VERDICT: SUBMIT", "VERDICT: SUBMIT"],
    implement: "echo x >> work.txt; git add work.txt",
  })
  t.run()
  assert.doesNotMatch(t.read("queue/calls"), /submit/)
})

for (const supervisor of ["claude", "codex"])
test(`waits on a ${supervisor} limit and keeps the plan for the retry`, { skip }, () => {
  const t = setup({ supervisor, replies: ["plan\nVERDICT: READY", "You've hit your weekly limit", "VERDICT: SUBMIT"] })
  assert.equal(t.run().status, 75)
  writeFileSync(t.at("queue/work-prompt"), "preserved")
  assert.equal(t.read("queue/calls"), "")
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/work-prompt"), "preserved")
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("stops the implementer when the worker itself is killed", { skip }, async () => {
  const t = setup({ replies: ["plan\nVERDICT: READY"], implement: 'echo $$ > "$Q_QUEUE_DIR/pid"; while :; do sleep 1; done' })
  const child = spawn(t.at("profile/supervised-worker"), { env: t.env, cwd: t.at("wt/T-1"), stdio: "ignore" })
  for (let i = 0; i < 200 && !existsSync(t.at("queue/pid")); i++) await sleep(50)
  await sleep(100)
  const pid = Number(t.read("queue/pid"))
  child.kill("SIGKILL")
  for (let i = 0; i < 60; i++) {
    await sleep(100)
    try {
      process.kill(pid, 0)
    } catch {
      return
    }
  }
  assert.fail("implementer still running")
})

test("implementation shell blocks recursive grep but supports filters", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "VERDICT: SUBMIT"],
    implement: `for opt in -rn -nR --recursive --dereference-recursive; do
  grep "$opt" needle . 2>/dev/null
  [[ $? == 2 ]] || exit 9
done
echo needle | grep -q needle && grep -q running "$Q_QUEUE_DIR/status" && echo ok > "$Q_QUEUE_DIR/search"`,
  })
  t.run()
  assert.equal(t.read("queue/search"), "ok\n")
})

for (const supervisor of ["claude", "codex"])
test(`architect, triage and QA tickets go to ${supervisor}`, { skip }, () => {
  const t = setup({ supervisor, replies: [] })
  for (const extra of [{ DISPATCH_MODE: "architect" }, { DISPATCH_MODE: "triage" }, { DISPATCH_QUEUE: "qa" }]) {
    const result = spawnSync(t.at("profile/supervised-worker"), { env: { ...t.env, ...extra }, encoding: "utf8", cwd: t.at("wt/T-1") })
    assert.equal(result.stdout, `${supervisor}-worker\n`)
  }
})

test("retries an OpenCode crash without spending a review", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement: `[[ -e "$Q_QUEUE_DIR/crashed" ]] || { touch "$Q_QUEUE_DIR/crashed"; echo "Error: UnexpectedStatus: 500"; exit 1; }
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/calls"), "submit\n")
  assert.equal(t.read("queue/n").trim(), "2")
})

test("requeues only its own ticket when OpenCode keeps crashing", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY"], implement: 'echo "Error: Failed to execute statement"; exit 1' })
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/calls"), "retry-provider T-1\n")
  assert.equal(t.read("queue/n").trim(), "1")
})

test("pauses dispatch on a DeepSeek limit", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY"], implement: 'echo "Error: usage limit reached"; exit 1' })
  assert.equal(t.run().status, 75)
  assert.equal(t.read("queue/calls"), "")
})

test("restarts an implementer whose log goes silent", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement: `[[ -e "$Q_QUEUE_DIR/hung" ]] || { echo $$ > "$Q_QUEUE_DIR/hung"; echo started; trap "" TERM; while :; do sleep 1; done; }
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  t.env.ROCHE_STALL_SECONDS = "5"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.throws(() => process.kill(Number(t.read("queue/hung")), 0))
  assert.match(t.read("queue/work-prompt"), /도중에 끊겼습니다/)
  assert.equal(t.read("queue/calls"), "submit\n")
  assert.equal(t.read("queue/n").trim(), "2")
})

test("leaves a slow implementer alone while its log keeps moving", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement: `echo run >> "$Q_QUEUE_DIR/runs"
for i in 1 2 3 4 5 6 7 8 9; do echo step $i; sleep 1; done
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  t.env.ROCHE_STALL_SECONDS = "5"
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/runs"), "run\n")
})

test("leaves a silent implementer alone while it waits for a gate", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement: `echo run >> "$Q_QUEUE_DIR/runs"
(bash -c 'sleep 20; :' tools/gate_lock.ts)
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  t.env.ROCHE_STALL_SECONDS = "8"
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/runs"), "run\n")
})

const git = (t, ...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: t.at("wt/T-1"), encoding: "utf8" })

const behindMain = (t, mainFile) => {
  git(t, "checkout", "-qb", "wt/T-1")
  writeFileSync(t.at("wt/T-1", "own.txt"), "own\n")
  git(t, "add", "own.txt")
  git(t, "commit", "-qm", "own")
  git(t, "checkout", "-q", "main")
  writeFileSync(t.at("wt/T-1", mainFile), "from main\n")
  git(t, "add", mainFile)
  git(t, "commit", "-qm", "newer main")
  git(t, "checkout", "-q", "wt/T-1")
  writeFileSync(t.at("wt/T-1", "own.txt"), "own edited\n")
  writeFileSync(t.at("wt/T-1", "draft.txt"), "draft\n")
}

const reportState = `git status --porcelain > "$Q_QUEUE_DIR/state"; git merge-base --is-ancestor main HEAD && echo current >> "$Q_QUEUE_DIR/state"
git add own.txt draft.txt; git commit -qm work`

test("moves a reused worktree onto main and keeps unfinished edits", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"], implement: reportState })
  behindMain(t, "gate.txt")
  assert.equal(t.run().status, 0)
  assert.equal(t.read("queue/state"), " M own.txt\n?? draft.txt\ncurrent\n")
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("keeps the work and never submits while main still conflicts", { skip }, () => {
  const t = setup({ replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"], implement: reportState })
  behindMain(t, "own.txt")
  assert.equal(t.run().status, 0)
  assert.match(t.read("queue/calls"), /^block /)
  assert.match(t.read("queue/work-prompt"), /rebase main/)
  assert.equal(readFileSync(t.at("wt/T-1", "own.txt"), "utf8"), "own edited\n")
})

test("Opus implements and its streamed answer reaches the log", { skip }, () => {
  const t = setup({
    hands: "opus",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    opus: `echo '{"type":"assistant","message":{"content":[{"type":"text","text":"opus was here"},{"type":"tool_use","name":"Bash","input":{"command":"ls"}}]}}'
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  const result = t.run()
  const out = result.stdout
  assert.equal(result.status, 0, out + result.stderr)
  assert.match(t.read("wt/_logs/opus-prompt"), /ticket body/)
  assert.match(out, /Opus 구현 1\/2/)
  assert.match(out, /opus was here\n\$ Bash ls/)
  assert.match(t.read("queue/calls"), /submit/)
})

test("reviews finished work instead of waiting for a leftover background job", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement: "echo done >> work.txt; git add work.txt; git commit -qm work; printf '\\033[90mwaiting for 1 background job\\033[0m\\n'; sleep 60",
  })
  t.env.ROCHE_STALL_SECONDS = "40"
  t.env.ROCHE_LINGER_SECONDS = "3"
  const result = t.run()
  const out = result.stdout
  assert.equal(result.status, 0, out + result.stderr)
  assert.match(out, /끝낸 것으로 봄/)
  assert.equal(out.match(/DeepSeek 구현 1\/2/g).length, 1)
  assert.match(t.read("queue/calls"), /submit/)
})

test("reviews finished Opus work instead of waiting for its leftover server", { skip }, () => {
  const t = setup({
    hands: "opus",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    opus: `echo done >> work.txt; git add work.txt; git commit -qm work
echo '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"vite &"}}]}}'
sleep 5
echo '{"type":"assistant","message":{"content":[{"type":"text","text":"finished"}]}}'
sleep 60`,
  })
  t.env.ROCHE_STALL_SECONDS = "40"
  t.env.ROCHE_LINGER_SECONDS = "3"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /finished[\s\S]*끝낸 것으로 봄/)
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("lets Opus finish uncommitted work left behind a background job", { skip }, () => {
  const t = setup({
    hands: "opus",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    opus: `case "$*" in *"처음부터 다시 하지 말고"*) git commit -qm work -- work.txt; exit ;; esac
echo done >> work.txt; git add work.txt
echo '{"type":"assistant","message":{"content":[{"type":"text","text":"waiting for the check"}]}}'
sleep 60`,
  })
  t.env.ROCHE_STALL_SECONDS = "40"
  t.env.ROCHE_LINGER_SECONDS = "3"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /마무리를 이어서 실행/)
  assert.equal(result.stdout.match(/Opus 구현 1\/2/g).length, 1)
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("keeps waiting while Opus runs a multi-line command", { skip }, () => {
  const t = setup({
    hands: "opus",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    opus: `echo '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"cd web\\nbun run lint"}}]}}'
sleep 9
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  t.env.ROCHE_STALL_SECONDS = "40"
  t.env.ROCHE_LINGER_SECONDS = "3"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.doesNotMatch(result.stdout, /끝낸 것으로 봄/)
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("keeps waiting while Opus runs a command longer than the inspected tail", { skip }, () => {
  const t = setup({
    hands: "opus",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    opus: `echo '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"echo ${"check ".repeat(60)}"}}]}}'
sleep 9
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  t.env.ROCHE_STALL_SECONDS = "40"
  t.env.ROCHE_LINGER_SECONDS = "3"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.doesNotMatch(result.stdout, /끝낸 것으로 봄/)
  assert.equal(t.read("queue/calls"), "submit\n")
})

test("runs the rule, play and review stages inside one ticket", { skip }, () => {
  const t = setup({
    replies: ["rules\nVERDICT: DONE", "plan\nVERDICT: READY", "good\nVERDICT: SUBMIT", "button hidden\nVERDICT: REWORK", "good\nVERDICT: SUBMIT", "fine\nVERDICT: PASS"],
  })
  t.env.DISPATCH_PROMPT = "ticket body\n단계: 규칙 game-designer → 구현 → 플레이 playtest-qa"
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(t.read("queue/calls"), "submit\n")
  assert.match(t.read("queue/prompt-1"), /game-designer/)
  assert.match(t.read("queue/prompt-4"), /playtest-qa/)
  assert.match(t.read("wt/_logs/dispatchd/T-1.supervise.last/review-1.md"), /button hidden/)
  assert.equal(t.read("queue/n").trim(), "6")
})

test("asks the implementer to resolve a conflict with main before submitting", { skip }, () => {
  const t = setup({
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT", "good\nVERDICT: SUBMIT"],
    implement: `if [[ -e "$Q_QUEUE_DIR/clashed" ]]; then
  git -c core.hooksPath=/dev/null rebase main >/dev/null 2>&1; printf 'both\\n' > same.txt; git add same.txt; GIT_EDITOR=true git rebase --continue >/dev/null 2>&1
else
  touch "$Q_QUEUE_DIR/clashed"
  tree=$(printf '100644 blob %s\\tsame.txt\\n' "$(echo theirs | git hash-object -w --stdin)" | git mktree)
  git update-ref refs/heads/main "$(git commit-tree "$tree" -p main -m theirs)"
  echo mine > same.txt; git add same.txt; git commit -qm mine
fi`,
  })
  execFileSync("git", ["switch", "-qc", "wt/T-1"], { cwd: t.at("wt/T-1") })
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(t.read("queue/calls"), "submit\n", result.stdout)
  assert.match(t.read("queue/work-prompt"), /rebase main/)
  assert.equal(t.read("wt/T-1/same.txt"), "both\n")
})

test("Astra implements on low effort without writing the queue", { skip }, () => {
  const t = setup({
    hands: "astra",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    astra: `"$ROCHE_MAIN_REPO/tools/queue/q" submit T-1
[[ "$(git remote get-url --push origin)" == /dev/null/x ]] || exit 9
echo done >> work.txt; git add work.txt; git commit -qm work`,
  })
  execFileSync("git", ["remote", "add", "origin", "git@github.com:x"], { cwd: t.at("wt/T-1") })
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(t.read("wt/_logs/astra-prompt"), /ticket body/)
  assert.equal(t.read("queue/calls"), "submit\n")
  assert.match(execFileSync("git", ["log", "--oneline"], { cwd: t.at("wt/T-1"), encoding: "utf8" }), /work/)
})

test("gives a ticket to the implementer with fewer tickets in progress", { skip }, () => {
  const t = setup({ hands: "deepseek astra", replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"] })
  mkdirSync(t.at("wt/_logs/dispatchd/T-2.supervise"))
  writeFileSync(t.at("wt/_logs/dispatchd/T-2.supervise/implementer"), "deepseek\n")
  assert.equal(t.run().status, 0)
  assert.ok(existsSync(t.at("wt/_logs/astra-prompt")))
  assert.equal(existsSync(t.at("queue/work-prompt")), false)
})

for (const [why, implement] of [
  ["limit", 'echo "Error: usage limit reached"; exit 1'],
  ["crash", 'echo "Error: Failed to execute statement"; exit 1'],
])
test(`hands the ticket to Astra after a DeepSeek ${why}`, { skip }, () => {
  const t = setup({
    hands: "deepseek astra",
    replies: ["plan\nVERDICT: READY", "good\nVERDICT: SUBMIT"],
    implement,
    astra: "echo done >> work.txt; git add work.txt; git commit -qm work",
  })
  const result = t.run()
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(t.read("wt/_logs/astra-prompt"), /도중에 끊겼습니다/)
  assert.equal(t.read("queue/calls"), "submit\n")
})
