package main

import "fmt"

func releaseWait(id string) {
	runLocked(func() {
		ds := loadData("")
		t := ds.snap.ByID[id]
		if t == nil || !ds.snap.MergeWaitFinished(t) {
			return
		}
		t.Raw.Set("status", "queued")
		clearUnblockFields(t)
		saveQ(ds, t.Queue)
		fmt.Println(id)
	})
}
