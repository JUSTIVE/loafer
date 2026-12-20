package gitx

import (
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"
)

func TestLandingConflictsOnlyNamesFilesTheMergeTouches(t *testing.T) {
	repo := t.TempDir()
	write := func(name, text string) {
		if err := os.WriteFile(filepath.Join(repo, name), []byte(text), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	git := func(args ...string) string {
		out, err := Output(repo, 30*time.Second, append([]string{"-c", "user.name=t", "-c", "user.email=t@example.invalid"}, args...)...)
		if err != nil {
			t.Fatal(err)
		}
		return strings.TrimSpace(out)
	}
	git("init", "-q", "-b", "main")
	write("a[1].txt", "old")
	write("notes.md", "old")
	git("add", ".")
	git("commit", "-qm", "base")
	base := git("rev-parse", "HEAD")
	write("a[1].txt", "new")
	write("한글.txt", "new")
	git("add", ".")
	git("commit", "-qm", "head")
	head := git("rev-parse", "HEAD")
	git("reset", "-q", "--hard", base)

	check := func(want []string) {
		t.Helper()
		got, err := LandingConflicts(repo, base, head)
		if err != nil || !reflect.DeepEqual(got, want) {
			t.Fatalf("got %q %v, want %q", got, err, want)
		}
	}
	check(nil)
	write("notes.md", "draft")
	write("a1.txt", "untracked neighbour")
	check(nil)
	write("한글.txt", "untracked collision")
	check([]string{"한글.txt"})
	write("a[1].txt", "draft")
	check([]string{"a[1].txt", "한글.txt"})
	if _, err := LandingConflicts(repo, "missing", head); err == nil {
		t.Fatal("unknown base must fail")
	}
}
