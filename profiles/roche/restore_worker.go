package main

import (
	"encoding/json"
	"fmt"
	"loafer/roche/internal/queue"
	"os"
	"path/filepath"
	"time"
)

func activeWork(id string) bool {
	var state struct {
		PID     int
		Updated time.Time `json:"updated_at"`
		Workers []struct {
			ID, Mode string
			PID      int
		}
	}
	data, err := os.ReadFile(filepath.Join(os.Getenv("ROCHE_WT_ROOT"), "_locks", "dispatchd.state.json"))
	if err != nil || json.Unmarshal(data, &state) != nil || !dispatchPIDAlive(state.PID) || time.Since(state.Updated) > time.Minute {
		return false
	}
	for _, w := range state.Workers {
		if w.ID == id && w.Mode == "work" && dispatchPIDAlive(w.PID) {
			return true
		}
	}
	return false
}

func restoreWorker(id string) {
	runLocked(func() {
		ds := loadData("")
		t := ds.snap.ByID[id]
		if t == nil || t.Status != queue.StatusQueued || !activeWork(id) || !branchInLocalWorktree(id, "wt/"+id) {
			exitMessage("실행 중인 작업과 대기 티켓을 대조할 수 없습니다: " + id)
		}
		if held := ds.snap.NonMergingFileBlockers(t, true); len(held) > 0 {
			exitMessage(fmt.Sprint("쓰기 충돌: ", held))
		}
		t.Raw.Set("status", "running")
		saveQ(ds, t.Queue)
		fmt.Println(formatRow(t.Queue, refreshed(t), nil))
	})
}
