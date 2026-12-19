package main

import (
	"fmt"
	"os"
	"path/filepath"
	"testing"
)

func TestGhostReapPreservesLiveWorker(t *testing.T) {
	setupMergedGhostEnv(t, `{"tasks":[{"id":"I-001","status":"running"},{"id":"I-002","status":"running"}]}`)
	locks := filepath.Join(WT_ROOT, "_locks")
	if err := os.MkdirAll(locks, 0755); err != nil {
		t.Fatal(err)
	}
	state := fmt.Sprintf(`{"workers":[{"id":"I-001","pid":%d},{"id":"I-002","pid":0}]}`, os.Getpid())
	if err := os.WriteFile(filepath.Join(locks, "dispatchd.state.json"), []byte(state), 0600); err != nil {
		t.Fatal(err)
	}
	called := false
	d := &Daemon{ghostProbe: func(_ string, items []*task) map[string]daemonGhostState {
		called = true
		if len(items) != 1 || items[0].id != "I-002" {
			t.Fatal("살아 있는 워커는 회수 대상에서 제외해야 합니다")
		}
		return nil
	}}
	d.maybeReapGhosts()
	if !called {
		t.Fatal("종료된 워커의 회수 검사가 누락됐습니다")
	}
}
