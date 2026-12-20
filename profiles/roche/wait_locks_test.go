package queue

import (
	"testing"

	"loafer/roche/internal/pyjson"
)

func waitLockItem(id string, status Status, extra ...pyjson.Field) *Item {
	return newItem("web", pyjson.NewObject(append([]pyjson.Field{
		{Key: "id", Value: id},
		{Key: "status", Value: string(status)},
		{Key: "priority", Value: -100},
		{Key: "arch", Value: "approved"},
		{Key: "writes", Value: []any{"web/shared.ts"}},
	}, extra...)...))
}

func readyWith(waiter *Item, others ...*Item) bool {
	items := append([]*Item{waitLockItem("W-1", StatusQueued), waiter}, others...)
	s := NewSnapshot([]*Queue{{Name: "web", Limit: 9, Items: items}}, func(*Item) bool { return true })
	for _, p := range s.Ready("") {
		if p.Item.ID == "W-1" {
			return len(s.FileBlockers(p.Item, true)) == 0
		}
	}
	return false
}

func TestBlockedWaiterReleasesLocksToItsPrerequisite(t *testing.T) {
	middle := waitLockItem("W-3", StatusQueued, pyjson.Field{Key: "depends_on", Value: []any{"W-1"}})
	for name, link := range map[string]pyjson.Field{
		"depends_on":            {Key: "depends_on", Value: []any{"W-1"}},
		"stacked_on":            {Key: "stacked_on", Value: "W-1"},
		"wait_for":              {Key: "wait_for", Value: []any{"W-1"}},
		"transitive depends_on": {Key: "depends_on", Value: []any{"W-3"}},
		"transitive stacked_on": {Key: "stacked_on", Value: "W-3"},
	} {
		if !readyWith(waitLockItem("W-2", StatusBlocked, link), middle) {
			t.Errorf("%s: prerequisite W-1 is still locked out by blocked W-2", name)
		}
	}
}

func TestOtherHoldersKeepTheirLocks(t *testing.T) {
	if readyWith(waitLockItem("W-2", StatusBlocked)) {
		t.Error("an unrelated blocked ticket lost its lock")
	}
	if readyWith(waitLockItem("W-2", StatusRunning, pyjson.Field{Key: "stacked_on", Value: "W-1"})) {
		t.Error("a running ticket lost its lock")
	}
}

func TestMergeWaitFinished(t *testing.T) {
	for _, tc := range []struct {
		wait   []string
		status Status
		want   bool
	}{
		{nil, StatusDone, false}, {[]string{"W-1"}, StatusDone, true}, {[]string{"W-1", "W-2"}, StatusMerging, false}, {[]string{"W-1"}, StatusCanceled, false}, {[]string{"W-1", "missing"}, StatusDone, false}, {[]string{"web/a.ts"}, StatusDone, false},
	} {
		w := waitLockItem("W-3", StatusBlocked)
		w.Hold = true
		w.WaitFor = tc.wait
		w.Deps = []string{"W-2"}
		s := grabSnapshot([]*Item{w, waitLockItem("W-1", StatusDone), waitLockItem("W-2", tc.status)}, true)
		if s.MergeWaitFinished(w) != tc.want {
			t.Fatal(tc)
		}
	}
}
