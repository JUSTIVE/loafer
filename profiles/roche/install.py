"""Install an already tested local build on macOS. Preserve the original service definitions."""

import os, sys, shutil, subprocess as sp, plistlib, json, fcntl, time, hashlib, signal, ctypes
from pathlib import Path

home = Path.home()
base = home / ".local/share/loafer/projects/roche"
repo = Path(sys.argv[1]).resolve()
build = Path(sys.argv[2]).resolve()
assert build.is_relative_to(base)
old = home / ".local/share/chessrogue/queue"
wt = Path(str(repo) + "-wt")
locks = wt / "_locks"
agents = home / "Library/LaunchAgents"
domain = "gui/" + str(os.getuid())


def ctl(*args, check=True):
    return sp.run(["launchctl", *map(str, args)], check=check, stdout=sp.DEVNULL)


def plist(role):
    return agents / ("com.roche." + role + ".plist")


def state(role):
    return json.loads((locks / (role + ".state.json")).read_text())


def idle():
    d, m = state("dispatchd"), state("merge_daemon")
    if d["workers"] or m["merging"] or m["gates"] or m["gated"] or m["merge"]:
        raise RuntimeError("active workers or gates: retry after drain")
    return d, m


def files(root):
    return {
        f.name: hashlib.sha256(f.read_bytes()).hexdigest()
        for f in root.iterdir()
        if f.suffix in (".json", ".tsv")
    }


assert old.is_dir() and not old.is_symlink() and not (base / "queue").exists()
assert not (base / "current").exists()
for name in ("boardd", "dispatchd", "merged", "q", "wt.sh"):
    assert os.access(build / "bin" / name, os.X_OK)
backup = base / ("backup-" + time.strftime("%Y%m%d-%H%M%S"))
backup.mkdir(mode=0o700)
for role in ("boardd", "merge-daemon"):
    shutil.copy2(plist(role), backup)
for f in ["dispatchd.state.json", "merge_daemon.state.json"]:
    shutil.copy2(locks / f, backup)
d, m = idle()
for status, name in [(d, "dispatchd"), (m, "merged")]:
    exe = sp.check_output(
        ["ps", "-p", str(status["pid"]), "-o", "comm="], text=True
    ).strip()
    assert exe == str(home / "Library/Application Support/roche/bin" / name), exe
host = Path(".loafer-tailnet-host").read_text().strip()
env = plistlib.loads(plist("merge-daemon").read_bytes())["EnvironmentVariables"]
env.update(
    ROCHE_MAIN_REPO=str(repo),
    ROCHE_WT_ROOT=str(wt),
    ROCHE_DISPATCH_MAX=str(d["max_workers"]),
    ROCHE_DISPATCH_QUEUES="web,tooling,qa",
    ROCHE_MQ_PARALLEL=str(m["parallel"]),
    ROCHE_DAEMON_INTERVAL="2",
    ROCHE_PMG_REMOTE="1",
    LOAFER_BOARD="http://127.0.0.1:4317/?project=roche",
    LOAFER_TAILNET_HOST=host.split(":")[0] + ":8443",
    LOAFER_TAILNET_BOARD="https://" + host + "/?project=roche",
)
env["PATH"] = (
    str(home / ".local/bin")
    + ":"
    + str(Path(shutil.which("node")).resolve().parent)
    + ":"
    + env["PATH"]
)
logs = home / "Library/Logs/loafer-roche"
logs.mkdir(exist_ok=True)
daemon = "local.loafer.roche.dispatchd"
jobs = [
    (
        "com.roche.boardd",
        [
            "boardd",
            "--port",
            "8765",
            "--repo",
            str(repo),
            "--here",
            str(repo / "tools/queue"),
        ],
    ),
    ("com.roche.merge-daemon", ["merged", "run"]),
    (daemon, ["dispatchd", "run"]),
]
assert not (agents / (daemon + ".plist")).exists()
for label, args in jobs:
    config = dict(
        Label=label,
        ProgramArguments=[str(base / "profile.sh"), *args],
        WorkingDirectory=str(repo),
        EnvironmentVariables=env,
        KeepAlive=True,
        RunAtLoad=True,
        ThrottleInterval=10,
        ExitTimeOut=620,
        StandardOutPath=str(logs / (label + ".log")),
        StandardErrorPath=str(logs / (label + ".log")),
    )
    (backup / (label + ".new")).write_bytes(plistlib.dumps(config))
    sp.run(["plutil", "-lint", backup / (label + ".new")], check=True)
with (old / ".q.lock").open("a") as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    shutil.copytree(old, backup / "queue", symlinks=True)
    assert files(old) == files(backup / "queue")
    print("backup", backup, flush=True)
    assert idle() == (d, m) or [s["pid"] for s in idle()] == [d["pid"], m["pid"]]
    (base / "repo").write_text(str(repo) + "\n")
    shutil.copy2(Path(__file__).with_name("profile.sh"), base / "profile.sh")
    for worker in ("supervised-worker", "claude-worker", "codex-worker"):
        shutil.copy2(Path(__file__).with_name(worker), base / worker)
    shutil.copytree(Path(__file__).with_name("search-bin"), base / "search-bin", dirs_exist_ok=True)
    (base / "triage-work").mkdir(exist_ok=True)
    (base / "current").symlink_to(build)
    # On macOS swap the symlink with the queue directory in one filesystem operation.
    (base / "queue").symlink_to(base / "queue")
    lib = ctypes.CDLL(None, use_errno=True)
    if lib.renamex_np(os.fsencode(old), os.fsencode(base / "queue"), 2) != 0:
        (base / "queue").unlink()
        raise OSError(ctypes.get_errno(), "queue swap")
    assert old.samefile(base / "queue") and files(old) == files(backup / "queue")
for role, st in [("dispatchd", d), ("merge_daemon", m)]:
    idle()
    assert state(role)["pid"] == st["pid"]
    os.kill(st["pid"], signal.SIGTERM)
    for _ in range(150):
        try:
            os.kill(st["pid"], 0)
        except ProcessLookupError:
            break
        time.sleep(0.1)
    else:
        raise RuntimeError("old daemon not stopped")
ctl("bootout", domain + "/com.roche.boardd")
for label, args in jobs:
    path = agents / (label + ".plist")
    shutil.copy2(backup / (label + ".new"), path)
sp.run(
    ["git", "-C", repo, "config", "--local", "loafer.profile", base / "profile.sh"],
    check=True,
)
sp.run([sys.executable, Path(__file__).with_name("agents.py")], check=True)
print("Loafer profile activated")
