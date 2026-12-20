"""Verify the local landing path with two independent submissions, then the push that follows it."""

import json, os, subprocess as sp, sys, tempfile, time
from pathlib import Path

bin = Path(sys.argv[1]).resolve() / "bin"
with tempfile.TemporaryDirectory() as tmp:
    home = Path(tmp)
    main = home / "main"
    main.mkdir()
    wt = home / "wt"
    queue = home / "queue"
    queue.mkdir()
    env = dict(
        os.environ,
        HOME=tmp,
        ROCHE_MAIN_REPO=str(main),
        Q_REPO_ROOT=str(main),
        ROCHE_WT_ROOT=str(wt),
        Q_QUEUE_DIR=str(queue),
        LOAFER_Q=str(bin / "q"),
        ROCHE_DAEMON_WT=str(home / "gate"),
        ROCHE_MQ_PARALLEL="2",
        GIT_CONFIG_NOSYSTEM="1",
        GIT_ALLOW_PROTOCOL="file",
    )

    def git(*args, cwd=main):
        return sp.check_output(["git", *args], cwd=cwd, env=env, text=True).strip()

    git("init", "-q", "-b", "main")
    git("config", "user.name", "Test")
    git("config", "user.email", "test@example.invalid")
    prof = main / "tools/integration/profiles"
    prof.mkdir(parents=True)
    for name in ("engineer", "web", "full"):
        (prof / (name + ".txt")).write_text("/*\n")
    shared = "export function first() { return 0 }\n\n// separate hunks\n\nexport function second() { return 0 }\n"
    (main / "shared.ts").write_text(shared)
    git("add", "tools", "shared.ts")
    git("commit", "-qm", "initial")
    remote = home / "remote.git"
    sp.run(["git", "init", "-q", "--bare", remote], env=env, check=True)
    git("remote", "add", "origin", str(remote))
    tasks = []
    for i in [1, 2]:
        code = "I-00" + str(i)
        path = wt / code
        git("worktree", "add", "-q", "-b", "wt/" + code, str(path))
        (path / code).write_text(code)
        name = "first" if i == 1 else "second"
        (path / "shared.ts").write_text(
            shared.replace(name + "() { return 0", name + "() { return " + str(i))
        )
        git("add", code, "shared.ts", cwd=path)
        git("commit", "-qm", code, cwd=path)
        tasks.append(
            dict(
                id=code,
                title=code,
                priority=1,
                status="running",
                branch="wt/" + code,
                writes=[code, "shared.ts:first" if i == 1 else "shared.ts"],
                depends_on=[],
                decision_ref="U-0001",
            )
        )
    file = queue / "tooling.json"

    def ready_count(second):
        copies = [
            dict(t, status="queued", writes=["shared.ts:" + name])
            for t, name in zip(tasks, ["first", second])
        ]
        file.write_text(json.dumps(dict(tasks=copies, limit=2)))
        result = sp.check_output([bin / "q", "ready"], cwd=main, env=env, text=True)
        return sum(t["id"] in result for t in tasks)

    assert ready_count("second") == 2
    assert ready_count("first") == 1
    file.write_text(json.dumps(dict(tasks=tasks)))
    (home / "gate").write_text("""set -eu
test "$1" = train-gate
cd "$ROCHE_WT_ROOT/$2"
if [ "$3" = --gate-only ]; then
 test -f "$2"
 echo "$ROCHE_MERGE_SLOT" >> "$HOME/slots"
 sleep .3
else
 git rev-parse HEAD
fi
""")
    bad = json.loads(file.read_text())
    bad["tasks"][0]["writes"] = [tasks[0]["id"], "shared.ts:second"]
    file.write_text(json.dumps(bad))
    rejected = sp.run(
        [bin / "q", "submit", tasks[0]["id"]], cwd=main, env=env, capture_output=True
    )
    assert (
        rejected.returncode != 0
        and json.loads(file.read_text())["tasks"][0]["status"] == "running"
    ), rejected
    file.write_text(json.dumps(dict(tasks=tasks)))
    for t in tasks:
        sp.run(
            [bin / "q", "submit", t["id"]],
            cwd=main,
            env=env,
            check=True,
            stdout=sp.DEVNULL,
        )
    for t, fn in zip(json.loads(file.read_text())["tasks"], ["first", "second"]):
        assert "shared.ts:" + fn in t["writes"], t
    notes = main / "tools/integration/profiles/full.txt"
    notes.write_text("uncommitted draft\n")
    try:
        sp.run(
            [bin / "merged", "run", "--once"], cwd=main, env=env, check=True, timeout=30
        )
        assert notes.read_text() == "uncommitted draft\n"
        assert all(t["status"] == "done" for t in json.loads(file.read_text())["tasks"])
        assert all((main / t["id"]).is_file() for t in tasks)
        assert all(
            "return " + str(i) in (main / "shared.ts").read_text() for i in [1, 2]
        )
        assert set((home / "slots").read_text().split()) == {"1", "2"}
        deadline = time.monotonic() + 10
        while git("for-each-ref", "--format=%(objectname)", cwd=remote) != git(
            "rev-parse", "main"
        ):
            assert time.monotonic() < deadline, "origin did not catch up with main"
            time.sleep(0.1)
        assert git("for-each-ref", "--format=%(refname)", cwd=remote) == (
            "refs/heads/main"
        )
        print(
            "PASS: local submit, two gate slots, cumulative fast-forward, queue completion, push"
        )
    except Exception:
        for p in (wt / "_logs").rglob("*.log"):
            print(p.read_text()[-700:])
        raise
