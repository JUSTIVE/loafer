package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"syscall"

	"loafer/roche/internal/gitx"
)

// Called inside q's exclusive queue lock, before the done transition.
func landVerified(repo, id, status, branch string, writes []string) {
	base, head, source := os.Getenv("LOAFER_BASE"), os.Getenv("LOAFER_HEAD"), os.Getenv("LOAFER_SOURCE")
	valid := regexp.MustCompile("^[0-9a-f]{40}$")
	if status != "merging" || !valid.MatchString(base) || !valid.MatchString(head) || !valid.MatchString(source) || base == head || branch != "wt/"+id || !regexp.MustCompile("^[A-Z]+-[0-9]+$").MatchString(id) {
		fmt.Fprintln(os.Stderr, "로컬 병합 입력 또는 제출 상태 오류")
		os.Exit(1)
	}
	git := func(dir string, args ...string) string {
		out, err := exec.Command("git", append([]string{"-C", dir}, args...)...).Output()
		if err != nil {
			fmt.Fprintln(os.Stderr, "로컬 병합 재검증 필요", args[0], err)
			os.Exit(4)
		}
		return strings.TrimSpace(string(out))
	}
	wt := filepath.Join(os.Getenv("ROCHE_WT_ROOT"), id)
	if git(repo, "symbolic-ref", "HEAD") != "refs/heads/main" || git(repo, "rev-parse", "HEAD") != base || git(wt, "rev-parse", "HEAD") != source || git(wt, "symbolic-ref", "HEAD") != "refs/heads/"+branch || git(repo, "rev-parse", "refs/merge-train/"+id) != head {
		fmt.Fprintln(os.Stderr, "기준 또는 워커 커밋 변경")
		os.Exit(4)
	}
	if conflicts, err := gitx.LandingConflicts(repo, base, head); err != nil || len(conflicts) > 0 {
		fmt.Fprintln(os.Stderr, "main의 저장 안 된 파일과 겹침", conflicts, err)
		os.Exit(4)
	}
	if git(wt, "status", "--porcelain", "--untracked-files=no") != "" {
		fmt.Fprintln(os.Stderr, "로컬 변경 정리 대기")
		os.Exit(4)
	}
	git(repo, "merge-base", "--is-ancestor", base, head)
	for _, w := range writes {
		if strings.Contains(w, ":") {
			if _, err := functionChanges(repo, base, head, writes); err != nil {
				fmt.Fprintln(os.Stderr, err)
				os.Exit(4)
			}
			break
		}
	}
	git(repo, "update-ref", "refs/loafer/submitted/"+id, source)
	git(repo, "merge", "--ff-only", "--no-edit", head)
	if git(repo, "rev-parse", "HEAD") != head {
		os.Exit(4)
	}
	if err := pushLanded(repo, os.Getenv("ROCHE_WT_ROOT")); err != nil {
		fmt.Fprintln(os.Stderr, "원격 푸시 시작 실패", err)
	}
}

const pushScript = `export GIT_TERMINAL_PROMPT=0
for wait in 0 15 60; do
  sleep "$wait"
  if git -C "$1" push --quiet origin refs/heads/main:refs/heads/main; then
    echo "$(date '+%F %T') 푸시 완료 $(git -C "$1" rev-parse --short refs/remotes/origin/main)"
    exit 0
  fi
done
echo "$(date '+%F %T') 푸시 실패"
exit 1`

// Detached so the remote cannot hold the queue lock or undo a landed merge.
func pushLanded(repo, worktreeRoot string) error {
	logs := filepath.Join(worktreeRoot, "_logs")
	if err := os.MkdirAll(logs, 0o755); err != nil {
		return err
	}
	log, err := os.OpenFile(filepath.Join(logs, "push_main.log"), os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
	if err != nil {
		return err
	}
	defer log.Close()
	push := exec.Command("/bin/sh", "-c", pushScript, "push-main", repo)
	push.Stdout, push.Stderr = log, log
	push.SysProcAttr = &syscall.SysProcAttr{Setsid: true}
	return push.Start()
}
