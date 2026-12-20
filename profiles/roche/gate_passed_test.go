package queue

import (
	"os"
	"path/filepath"
	"testing"
)

func passedFrom(t *testing.T, state string) map[string]bool {
	t.Helper()
	root := t.TempDir()
	if err := os.Mkdir(filepath.Join(root, "_locks"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(root, "_locks", "merge_daemon.state.json"), []byte(state), 0o644); err != nil {
		t.Fatal(err)
	}
	return GatePassedIn(root)
}

func TestFollowersStartOnlyAfterPrerequisitePassesGate(t *testing.T) {
	for state, want := range map[string]bool{
		`{"gates":[{"id":"W-1"}],"gated":[],"merge":null}`: false,
		`{"gates":[],"gated":["W-1"],"merge":null}`:        true,
		`{"gates":[],"gated":[],"merge":{"id":"W-1"}}`:     true,
		`broken`: false,
	} {
		dep := stackTestItem("web", "W-1", StatusMerging, 1, []string{"web/a.ts"}, nil, 1, "wt/W-1")
		child := stackTestItem("web", "W-2", StatusQueued, 2, []string{"web/b.ts"}, []string{"W-1"}, 0, "")
		sameFile := stackTestItem("web", "W-3", StatusQueued, 3, []string{"web/a.ts"}, nil, 0, "")
		s := grabSnapshot([]*Item{dep, child, sameFile}, true).WithGatePassed(passedFrom(t, state))
		if got := len(s.Ready("")) == 2; got != want {
			t.Errorf("%s: followers ready=%v, want %v", state, got, want)
		}
		if got := len(s.DepsAwaitingGate(child)) == 0; got != want {
			t.Errorf("%s: dependency cleared=%v, want %v", state, got, want)
		}
		if got := len(s.NonMergingFileBlockers(sameFile, true)) == 0; got != want {
			t.Errorf("%s: file cleared=%v, want %v", state, got, want)
		}
	}
}
