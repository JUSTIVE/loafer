"""Start missing Roche services from a terminal with access to the project volume."""

import fcntl, os, plistlib, subprocess as sp, time
from pathlib import Path

home = Path.home()
base = home / ".local/share/loafer/projects/roche"
with (base / "start.lock").open("a") as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    for label in (
        "com.roche.boardd",
        "com.roche.merge-daemon",
        "local.loafer.roche.dispatchd",
    ):
        cfg = plistlib.loads(
            (home / "Library/LaunchAgents" / (label + ".plist")).read_bytes()
        )
        args = cfg["ProgramArguments"]
        if not Path(cfg["WorkingDirectory"], ".git").exists():
            raise RuntimeError("Roche volume unavailable")
        if args[0] in sp.check_output(["ps", "-axo", "comm="], text=True).splitlines():
            print(label, "already running")
            continue
        env = {
            k: os.environ[k]
            for k in (
                "HOME",
                "USER",
                "LOGNAME",
                "TMPDIR",
                "LANG",
                "SSH_AUTH_SOCK",
                "PATH",
            )
            if k in os.environ
        }
        env.update(cfg["EnvironmentVariables"])
        with open(cfg["StandardOutPath"], "ab") as log:
            proc = sp.Popen(
                args,
                cwd=cfg["WorkingDirectory"],
                env=env,
                stdin=sp.DEVNULL,
                stdout=log,
                stderr=log,
                start_new_session=True,
            )
        time.sleep(1)
        if proc.poll() is not None:
            raise RuntimeError(cfg["StandardOutPath"])
        print(label, proc.pid)
