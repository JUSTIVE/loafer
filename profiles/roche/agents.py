from pathlib import Path
import os, subprocess as sp, plistlib, sys, re

home = Path.home()
base = home / ".local/share/loafer/projects/roche"
agents = home / "Library/LaunchAgents"

identity = os.environ.get("ROCHE_CODESIGN_ID")
if not identity:
    ids = re.findall(
        r"\b[A-F0-9]{40}\b",
        sp.check_output(
            ["security", "find-identity", "-v", "-p", "codesigning"], text=True
        ),
    )
    if len(ids) != 1:
        raise RuntimeError("ROCHE_CODESIGN_ID 필요")
    identity = ids[0]
out = home / "Library/Application Support/roche/bin"
backup = base / "original-bin"
backup.mkdir(exist_ok=True)
for role, label in [
    ("boardd", "com.roche.boardd"),
    ("merged", "com.roche.merge-daemon"),
    ("dispatchd", "local.loafer.roche.dispatchd"),
]:
    import shutil

    source = base / "current/bin" / role
    dest = out / role
    if not (backup / role).exists():
        shutil.copy2(dest, backup / role)
    temp = out / (role + ".loafer")
    shutil.copy2(source, temp)
    sp.run(
        [
            "codesign",
            "--force",
            "--sign",
            identity,
            "--identifier",
            "com.roche." + role,
            temp,
        ],
        check=True,
    )
    sp.run(["codesign", "--verify", temp], check=True)
    temp.replace(dest)
    path = agents / (label + ".plist")
    data = plistlib.loads(path.read_bytes())
    env = data["EnvironmentVariables"]
    root = str(base / "current/bin")
    env.update(
        LOAFER_Q=root + "/q",
        Q_REPO_ROOT=env["ROCHE_MAIN_REPO"],
        Q_QUEUE_DIR=str(base / "queue"),
        Q_WT_SH=root + "/wt.sh",
        ROCHE_DISPATCH_Q=root + "/q",
        ROCHE_DAEMON_WT=root + "/wt.sh",
        ROCHE_DISPATCH_WT=root + "/wt.sh",
        LOAFER_TRIAGE="off",
    )
    args = data["ProgramArguments"]
    data["ProgramArguments"] = [str(dest)] + args[
        2 if args[0].endswith("profile.sh") else 1 :
    ]
    path.write_bytes(plistlib.dumps(data))
sp.run([sys.executable, Path(__file__).with_name("start.py")], check=True)
