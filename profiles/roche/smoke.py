"""Verify the local landing path with two independent submissions and no remote."""

import json, os, subprocess as sp, sys, tempfile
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
    git("add", "tools")
    git("commit", "-qm", "initial")
    tasks = []
    for i in [1, 2]:
        code = "I-00" + str(i)
        path = wt / code
        git("worktree", "add", "-q", "-b", "wt/" + code, str(path))
        (path / code).write_text(code)
        git("add", code, cwd=path)
        git("commit", "-qm", code, cwd=path)
        tasks.append(
            dict(
                id=code,
                title=code,
                priority=1,
                status="running",
                branch="wt/" + code,
                writes=[code],
                depends_on=[],
                decision_ref="U-0001",
            )
        )
    file = queue / "tooling.json"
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
    for t in tasks:
        sp.run(
            [bin / "q", "submit", t["id"]],
            cwd=main,
            env=env,
            check=True,
            stdout=sp.DEVNULL,
        )
    try:
        sp.run(
            [bin / "merged", "run", "--once"], cwd=main, env=env, check=True, timeout=30
        )
        assert all(t["status"] == "done" for t in json.loads(file.read_text())["tasks"])
        assert all((main / t["id"]).is_file() for t in tasks)
        assert set((home / "slots").read_text().split()) == {"1", "2"}
        assert not git("remote")
        print(
            "PASS: local submit, two gate slots, cumulative fast-forward, queue completion"
        )
    except Exception:
        for p in (wt / "_logs").rglob("*.log"):
            print(p.read_text()[-700:])
        raise
