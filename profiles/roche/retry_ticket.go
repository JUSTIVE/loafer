package main

import "loafer/roche/internal/queue"

func retryProviderTicket(id string) {
	runLocked(func() {
		ds := loadData("")
		t := ds.snap.ByID[id]
		if t == nil || t.Status != queue.StatusRunning {
			return
		}
		t.Raw.Set("status", "queued")
		saveQ(ds, t.Queue)
	})
}
