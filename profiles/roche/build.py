"""Build Loafer's Roche profile from a pinned local source tree without modifying it."""

from pathlib import Path
import os, subprocess as sp, shutil, tempfile, sys

here = Path(__file__).resolve().parent
project = Path(sys.argv[1]).resolve()
target = Path(sys.argv[2]).resolve()
rev = "f5e4fddf9f6f64f3b062476fda6f481823da030b"
worktree_backup_rev = "365170d6e533922af20eb659e3191b973b054053"
standalone_wt_rev = "54514583a272014328071174c7f0dc2064b31fd8"
target.mkdir(parents=True, exist_ok=True)
root = Path(tempfile.mkdtemp(prefix="source-", dir=target)) / "tools"
root.mkdir()
parts = (
    ["go.mod", "integration/profiles"]
    + ["cmd/" + x for x in ["q", "dispatchd", "merged", "boardd"]]
    + [
        "internal/" + x
        for x in "clix fsx gitx gitdiff pyfnmatch pyjson pystr pytime queue flockx queuestore textw directivesdoc".split()
    ]
)
with tempfile.TemporaryFile() as tar:
    sp.run(
        ["git", "-C", project, "archive", rev + ":tools", *parts],
        stdout=tar,
        check=True,
    )
    tar.seek(0)
    sp.run(["tar", "-xf", "-", "-C", root], stdin=tar, check=True)
os.chdir(root)
sp.run(
    ["patch", "-p2", "--fuzz=0"],
    input=sp.check_output(
        ["git", "-C", project, "show", "--format=", worktree_backup_rev, "--", "tools/cmd/merged"]
    ),
    check=True,
    stdout=sys.stderr,
)
Path("integration/wt.sh").write_bytes(
    sp.check_output(
        ["git", "-C", project, "show", standalone_wt_rev + ":tools/integration/wt.sh"]
    )
)
Path("integration/wt.sh").chmod(0o755)


def edit(file, old, new):
    p = Path(file)
    s = p.read_text()
    if old not in s:
        raise RuntimeError((file, old))
    p.write_text(s.replace(old, new))


def block(file, a, b, replacement):
    s = Path(file).read_text()
    i = s.index(a)
    edit(file, s[i : s.index(b, i)], replacement)


for p in root.rglob("*.go"):
    if p.name.endswith("_test.go"):
        continue
    s = (
        p.read_text()
        .replace("roche/tools/internal/", "loafer/roche/internal/")
        .replace("origin/main", "refs/heads/main")
    )
    s = "".join(
        line
        for line in s.splitlines(True)
        if not ("_ = git" in line and '"fetch"' in line)
    )
    p.write_text(s)
for p in root.rglob("*_test.go"):
    p.write_text(
        p.read_text().replace("roche/tools/internal/", "loafer/roche/internal/")
    )
edit("go.mod", "module roche/tools", "module loafer/roche")
edit("internal/gitdiff/diff.go", '"refs/heads/main", "main"', '"refs/heads/main"')
shutil.copy(here / "provider_retry.go", "cmd/dispatchd/provider_retry.go")
shutil.copy(here / "provider_retry_test.go", "cmd/dispatchd/provider_retry_test.go")
shutil.copy(here / "retry_ticket.go", "cmd/q/retry_ticket.go")
edit(
    "cmd/q/main_run_overlaps.go",
    'case "doctor":',
    'case "retry-provider":\nretryProviderTicket(p.Arg(1))\ncase "doctor":',
)
daemon = "cmd/dispatchd/daemon.go"
edit(daemon, "type Daemon struct {", "type Daemon struct {\nretryAfter time.Time")
edit(daemon, "failed := map[string]bool{}", """if d.now().Before(d.retryAfter) { d.persistState(); return }
failed := map[string]bool{}""")
edit(daemon, 'outcome := "unknown"\n\tif res.Mode == ModeTriage {', """outcome := "unknown"
if providerUnavailable(res) {
 d.deferProvider(res)
 outcome = "provider_wait"
 if res.Mode == ModeWork {
  if _,err:=runQ(d.cfg,"retry-provider",res.ID);err!=nil {d.logf("%s 대기 복구 실패: %v",res.ID,err)}
 }
} else if res.Mode == ModeTriage {""")
shutil.copy(here / "restore_worker.go", "cmd/q/restore_worker.go")
edit(
    "cmd/q/main_run_overlaps.go",
    'case "doctor":',
    'case "restore-worker":\nrestoreWorker(p.Arg(1))\ncase "doctor":',
)
shutil.copy("cmd/q/ghost_reap_dispatch.go", "cmd/merged/ghost_reap_dispatch.go")
shutil.copy(here / "ghost_worker_test.go", "cmd/merged/ghost_worker_test.go")
edit(
    "cmd/merged/ghost_reap.go",
    "var running []*task",
    "liveWorkers := loadLiveDispatchWorkers(WT_ROOT)\nvar running []*task",
)
edit(
    "cmd/merged/ghost_reap.go",
    'if it.status() == "running" {',
    'if it.status() == "running" && !liveWorkers[id] {',
)
shutil.copy(here / "scopes.go", "internal/queue/loafer_scopes.go")
shutil.copy(here / "scopes_test.go", "internal/queue/loafer_scopes_test.go")
shutil.copy(here / "functions.go", "cmd/q/loafer_functions.go")
shutil.copy(here / "overlap.go", "internal/queue/loafer_overlap.go")
shutil.copy(here / "overlap_test.go", "internal/queue/loafer_overlap_test.go")
shutil.copy(here / "release_wait.go", "cmd/q/release_wait.go")
edit("cmd/q/main_run_overlaps.go", 'case "doctor":', 'case "release-wait":\nreleaseWait(p.Arg(1))\ncase "doctor":')
edit(daemon, "failed := map[string]bool{}", """snapWait := d.loadSnapshot()
for _, item := range snapWait.ByID {
 if d.cfg.QueueSet[item.Queue] && snapWait.MergeWaitFinished(item) {
  if _,busy:=d.workers[item.ID]; busy {continue}
  if out,err:=runQ(d.cfg,"release-wait",item.ID);err!=nil {d.logf("%s 보류 해제 실패: %v",item.ID,err)} else if strings.TrimSpace(out)!="" {d.logf("%s 선행 병합 완료로 보류 해제",item.ID)}
 }
}
failed := map[string]bool{}""")
edit("cmd/dispatchd/prompt.go", "아래 (a)~(e) 중 하나", "선행 병합만 기다리면 q block ID --hold --wait-for 선행ID,선행ID --on 사유 를 사용한다. 사람·도구 대기에는 --wait-for를 쓰지 않는다. 그 외에는 아래 (a)~(e) 중 하나")
for name in ("architect.go", "architect_test.go"):
    shutil.copy(here / name, "cmd/dispatchd/" + name)
edit(daemon, "if chosen == nil {\n\t\t\tbreak\n\t\t}\n\t\tif err := d.launch(ctx", """if a:=d.nextArchitect(snap,failed); a!=nil && (chosen==nil || queue.DispatchLess(a,chosen.Item)) {
 if err:=d.launchReview(ctx,a,ModeArchitect);err!=nil {failed[a.ID]=true;d.logf("%s 설계 검토 투입 실패: %v",a.ID,err)}
 continue
}
if chosen==nil {break}
if err := d.launch(ctx""")
edit(daemon, "func (d *Daemon) launchTriage(ctx context.Context, item *queue.Item) error {", """func (d *Daemon) launchTriage(ctx context.Context,item *queue.Item) error {return d.launchReview(ctx,item,ModeTriage)}
func (d *Daemon) launchReview(ctx context.Context,item *queue.Item,mode WorkerMode) error {""")
anchor = "prompt := buildTriagePrompt(d.cfg.MainRepo, id, blockedOn, workLogPath, showOut)"
edit(daemon, anchor, anchor + """
if mode==ModeArchitect {
 if err!=nil{return err}
 hash=archHash(item)
 triageLogPath=filepath.Join(d.cfg.WorkerLogsDir,id+".architect.log")
 prompt=d.architectPrompt(id,showOut)
}""")
import re
src = Path(daemon).read_text()
edit(daemon, re.search(r"Mode:\s+ModeTriage,",src).group(), "Mode: mode,")
edit(daemon, 'd.logf("분류 투입 %s (%s) pid=%d", id, item.Queue, ws.PID)', 'd.logf("%s 투입 %s (%s) pid=%d", mode,id,item.Queue,ws.PID)')
edit(daemon, "else if res.Mode == ModeTriage {", """else if res.Mode==ModeArchitect {
 if it,ok:=snap.ByID[res.ID];ok {
 outcome=string(it.Status)
 if it.Status==queue.StatusQueued && it.Get("arch")=="pending" {
 if err:=recordTriageAttempt(d.cfg.TriageStateFile,"arch:"+res.ID,res.BlockedOnHash,res.FinishedAt);err!=nil{d.logf("검토 기록 실패: %v",err)}
 }
 }
} else if res.Mode == ModeTriage {""")
shutil.copy(here / "wait_locks.go", "internal/queue/loafer_wait_locks.go")
shutil.copy(here / "wait_locks_test.go", "internal/queue/loafer_wait_locks_test.go")
edit(
    "internal/queue/queue.go",
    "if u.Status != StatusBlocked || s.hasSpace == nil",
    "if u.Status != StatusBlocked || s.waitsFor(u, t) || s.hasSpace == nil",
)
shutil.copy(here / "gate_passed.go", "internal/queue/loafer_gate_passed.go")
shutil.copy(here / "gate_passed_test.go", "internal/queue/loafer_gate_passed_test.go")
edit(
    "internal/queue/queue.go",
    "type Snapshot struct {",
    "type Snapshot struct {\n gatePassed map[string]bool",
)
stack = "internal/queue/stack.go"
edit(
    stack,
    "x.Status != StatusDone && x.Status != StatusMerging",
    "x.Status != StatusDone && !s.stackable(x)",
)
edit(
    stack,
    "case StatusMerging:\n\t\t\tmergingByID[x.ID] = x",
    "case StatusMerging:\n if !s.stackable(x) { hardBlocked = true; continue }\n mergingByID[x.ID] = x",
)
edit(stack, "!ok || x.Status != StatusMerging", "!ok || !s.stackable(x)")
edit(stack, "ok && x.Status == StatusMerging {", "ok && s.stackable(x) {")
edit(
    "internal/queue/frontier.go",
    "!ok || bx.Status != StatusMerging",
    "!ok || !s.stackable(bx)",
)
for file, old, root_dir in (
    ("cmd/q/main.go", "queue.NewSnapshot(qs, workspace.hasSpace)", 'localWorktree("")'),
    ("cmd/dispatchd/daemon.go", "queue.NewSnapshot(qs, hasSpace)", "d.cfg.WtRoot"),
    (
        "cmd/boardd/state.go",
        "queue.NewSnapshot(qs, e.hasWorkspace(g))",
        "filepath.Dir(e.LogDir)",
    ),
):
    edit(file, old, f"{old}.WithGatePassed(queue.GatePassedIn({root_dir}))")
edit(
    "cmd/q/write_run_edit.go",
    "profile, hasProfile := wtProfiles[t.Queue]",
    """if waiting := ds.snap.DepsAwaitingGate(t); len(waiting) > 0 && !force {
 exitMessage(fmt.Sprintf("start 거부: 선행 %s 가 아직 병합 게이트를 통과하지 못했다(U-1172). 통과한 뒤 start 하거나 --force", strings.Join(waiting, ",")))
 }
 profile, hasProfile := wtProfiles[t.Queue]""",
)
block("internal/queue/queue.go", "func Overlap(", "func DispatchLess(", "")
edit(
    "internal/queue/queue.go",
    "type Item struct {",
    "type Item struct {\n writesIndex lazyIndex\n readsIndex lazyIndex",
)
edit(
    "internal/queue/glob.go",
    "func PatternsOverlap(a, b string) bool {",
    """func PatternsOverlap(a, b string) bool {
 a,an:=Scope(a)
 b,bn:=Scope(b)
 if an!="" && bn!="" && an!=bn{return false}""",
)
edit(
    "internal/queue/glob.go",
    "func MatchPath(path, pattern string) bool {",
    """func MatchPath(path, pattern string) bool {
 path,_=Scope(path)
 pattern,_=Scope(pattern)""",
)
edit(
    "cmd/q/submit.go",
    "files, narrowed := narrowSubmitWrites(ds.repoRoot, branch)",
    """files, narrowed := narrowSubmitWrites(ds.repoRoot, branch)
 files,narrowed=submittedScopes(ds.repoRoot,branch,oldWrites,files,narrowed)""",
)
shutil.copy(here / "local.go", "cmd/q/loafer_local.go")
shutil.copy(here / "landing.go", "internal/gitx/landing.go")
shutil.copy(here / "landing_test.go", "internal/gitx/landing_test.go")
edit("cmd/merged/daemon.go", "type Daemon struct {", "type Daemon struct {\n landWait string")
edit("cmd/merged/daemon.go", 'import (\n\t"fmt"', 'import (\n"loafer/roche/internal/gitx"\n\t"fmt"')
edit(
    "cmd/q/write_run_edit.go",
    'case "done":',
    """case "done":
 if os.Getenv("LOAFER_HEAD")!="" { landVerified(ds.repoRoot,id,string(t.Status),queue.AsString(t.Get("branch")),t.Writes) }""",
)
edit("cmd/q/write_run_edit.go", '"loafer/roche/internal/queuestore"', "")
edit("cmd/q/write_run_edit.go", "root := queuestore.RepoRoot()", "")
edit("cmd/q/write_run_edit.go", ' || gitx.LsRemoteHeads(root, "origin", branch)', "")
edit("cmd/q/write_run_edit.go", "에도 origin 에도", "에")
# The train keeps the original worker checkout untouched. Only the tested ref can land.
block(
    "cmd/merged/git_util.go",
    'res := runSh([]string{"git", "-C", GITDIR, "fetch"',
    'if res.err != nil || res.timedOut || res.rc != 0 {\n\t\treturn ""\n\t}\n\ts := strings.TrimSpace(res.stdout)',
    """res:=gitIn(GITDIR,"rev-parse","refs/heads/main")
 """,
)
edit(
    "cmd/merged/daemon.go",
    "type gateJob struct {",
    "type gateJob struct {\n source string",
)
edit(
    "cmd/merged/daemon.go",
    "type gatedInfo struct {",
    "type gatedInfo struct {\n source string",
)
edit(
    "cmd/merged/train_prepare.go",
    "own, err := ownCommitsOf(realWt)",
    """source:=gitHead(realWt)
 if source==nil{return nil,errors.New("워커 HEAD 확인 실패")}
 own, err := ownCommitsOf(realWt)""",
)
edit(
    "cmd/merged/train_prepare.go",
    "isolated: true, tempRoot:",
    "source:*source, isolated: true, tempRoot:",
)
edit(
    "cmd/merged/train_gates.go",
    "&gatedInfo{qname:",
    "&gatedInfo{source:j.source,qname:",
)
block(
    "cmd/merged/daemon.go",
    "if gi.isolated {",
    "if err != nil {\n\t\t\t\treturn err\n\t\t\t}\n\t\t\td.job",
    """if !gi.isolated||gi.head==nil||gi.source==""{return fmt.Errorf("격리된 게이트 결과 필요")}
 conflicts,err:=gitx.LandingConflicts(MAIN,gi.base,*gi.head)
 if err!=nil||len(conflicts)>0 {
  wait:=fmt.Sprintf("병합 대기 %s: main에 저장 안 된 파일이 겹친다: %s",first.tid,strings.Join(conflicts,", "))
  if err!=nil{wait=fmt.Sprintf("병합 대기 %s: main 확인 실패: %v",first.tid,err)}
  if wait!=d.landWait {d.landWait=wait;logMsg("%s",wait)}
  return nil
 }
 d.landWait=""
 delete(d.gated,first.tid)
 argv:=[]string{os.Getenv("LOAFER_Q"),"--queue",first.qname,"done",first.tid,"--result","로컬 병합 main "+*gi.head}
 logMsg("로컬 병합 시작 %s (%s)",first.tid,first.qname)
 proc,out,path,offset,err:=d.spawn(argv,first.tid,map[string]string{"LOAFER_BASE":gi.base,"LOAFER_SOURCE":gi.source,"LOAFER_HEAD":*gi.head})
 """,
)
m = "cmd/merged/merge_job.go"
edit(
    m,
    'qpath := filepath.Join(MAIN, "tools", "queue", "q")',
    'qpath := os.Getenv("LOAFER_Q")',
)
block(m, "outcome := syncChangelog()", "d.autoUnblockOnMerge", "")
block(m, 'prText := "None"', 'shaText := "None"', "")
edit(m, 'fmt.Sprintf("PR #%s main %s", prText, shaText)', '"로컬 main "+shaText')
edit(m, "wt.sh pr", "로컬 병합")
edit(
    m,
    'logMsg("재게이트 필요',
    'd.invalidateDescendants(j.tid);delete(d.prepared,j.tid);cleanupTempAndRef(j.tid);logMsg("재게이트 필요',
)
block(
    m,
    "func cleanupTask(",
    "func (d *Daemon) pruneState",
    """func cleanupTask(qname string,t *task) bool {
 if !strings.HasPrefix(resultString(t),"로컬 병합 main "){return true}
 tid:=t.id
 wt:=filepath.Join(WT_ROOT,tid)
 source:=gitIn(MAIN,"rev-parse","refs/loafer/submitted/"+tid)
 if source.rc!=0{return false}
 expected:=strings.TrimSpace(source.stdout)
 if dirExists(wt){
  if head:=gitHead(wt);head==nil||*head!=expected{return false}
  if gitIn(MAIN,"worktree","remove",wt).rc!=0{return false}
 }
 if gitIn(MAIN,"update-ref","-d","refs/heads/wt/"+tid,expected).rc!=0{return false}
 return qcall("--queue",qname,"edit",tid,"--set","cleaned="+time.Now().Format("2006-01-02"))
}
""",
)
Path("cmd/merged/changelog.go").unlink()
edit(
    "cmd/dispatchd/daemon.go",
    "if isPaused(d.cfg.PausedFile) {",
    """if b,err:=os.ReadFile(filepath.Join(d.cfg.LocksDir,"loafer.limit"));err==nil{
 var n int
 if _,err:=fmt.Sscan(string(b),&n);err==nil&&n>0&&n<=64{d.cfg.MaxWorkers=n}
 }
 if isPaused(d.cfg.PausedFile) {""",
)
# Do not add triage jobs on machines previously running the work-only dispatcher.
edit(
    "cmd/dispatchd/daemon.go",
    "triageCap := triageLimit",
    'if os.Getenv("LOAFER_TRIAGE")=="off" {d.persistState();return}\n triageCap := triageLimit',
)
edit(
    "cmd/dispatchd/prompt.go",
    "return injectAgentRole(mainRepo, agent, b.String())",
    """b.WriteString("\\n쓰기 범위의 파일:함수 또는 파일:클래스.메서드는 해당 본문만 변경할 수 있습니다. 시그니처나 공통 영역을 변경해야 하면 block으로 보고하세요. 로컬 병합 전용입니다. push와 GitHub PR을 사용하지 말고 q submit에서 끝내세요.\\n")
 return injectAgentRole(mainRepo, agent, b.String())""",
)
edit(
    "cmd/boardd/server.go",
    'b, err := os.ReadFile(filepath.Join(sv.env.Here, "board.html"))',
    """if r.URL.Query().Get("legacy")!="1" && os.Getenv("LOAFER_BOARD")!="" {
  dest:=os.Getenv("LOAFER_BOARD")
  if r.Host==os.Getenv("LOAFER_TAILNET_HOST") && os.Getenv("LOAFER_TAILNET_BOARD")!=""{dest=os.Getenv("LOAFER_TAILNET_BOARD")}
  http.Redirect(w,r,dest,http.StatusTemporaryRedirect);return
 }
 b, err := os.ReadFile(filepath.Join(sv.env.Here, "board.html"))""",
)
wt = "wt.sh"
shutil.copy("integration/wt.sh", wt)
Path(wt).write_text(Path(wt).read_text().replace("WT_MAX:-32", "WT_MAX:-48"))
edit(
    wt,
    'export ROCHE_PMG_MAX="${ROCHE_MQ_PARALLEL:-4}"\n',
    'export ROCHE_PMG_MAX="${ROCHE_MQ_PARALLEL:-4}"\n'
    '    if [ "$SLOT" -gt "${ROCHE_REMOTE_LANES:-2}" ]; then export ROCHE_PMG_REMOTE=0 ROCHE_PMG_MAX=1; fi\n',
)
edit(
    wt,
    'HERE="$(cd "$(dirname "$0")" && pwd)"',
    'HERE="${ROCHE_MAIN_REPO:?}/tools/integration"',
)
edit(
    wt,
    'git -C "$MAIN" fetch -q origin main || die 2 "fetch origin main 실패(네트워크?). 낡은 기준으로 만들지 않는다"',
    'git -C "$MAIN" rev-parse --verify refs/heads/main >/dev/null || exit 2',
)
edit(
    wt,
    'case "$cmd" in',
    """case "$cmd" in
  new|path|train-gate|pr) ;;
  *) echo "Loafer: new, train-gate, pr(로컬 제출) 전용" >&2;exit 2 ;;
esac
case "$cmd" in""",
)
edit(wt, "origin/main", "refs/heads/main")
block(
    wt,
    "  pr)\n",
    "  bundle)\n",
    """  pr)
    exec "${LOAFER_Q:?}" submit "${1:-}"
    ;;
""",
)
out = root / "bin"
out.mkdir()
sp.run(
    [
        "bun",
        "build",
        here / "functions.js",
        "--target=node",
        "--format=cjs",
        "--outfile",
        out / "functions.cjs",
    ],
    check=True,
    stdout=sys.stderr,
)
sp.run(["gofmt", "-w", "cmd", "internal"], check=True)
sp.run(
    [
        "go",
        "build",
        "-buildvcs=false",
        "-o",
        out,
        "./cmd/q",
        "./cmd/merged",
        "./cmd/boardd",
        "./cmd/dispatchd",
    ],
    check=True,
)
sp.run(["bash", "-n", wt], check=True)
shutil.copy(wt, out / "wt.sh")
print(root)
