package queue

import (
	"encoding/json"
	"os"
	"path/filepath"
)

func GatePassedIn(wtRoot string) map[string]bool {
	passed := map[string]bool{}
	var state struct {
		Gated []string
		Merge *struct{ ID string }
	}
	raw, err := os.ReadFile(filepath.Join(wtRoot, "_locks", "merge_daemon.state.json"))
	if err != nil || json.Unmarshal(raw, &state) != nil {
		return passed
	}
	for _, id := range state.Gated {
		passed[id] = true
	}
	if state.Merge != nil {
		passed[state.Merge.ID] = true
	}
	return passed
}

func (s *Snapshot) WithGatePassed(passed map[string]bool) *Snapshot {
	s.gatePassed = passed
	return s
}

func (s *Snapshot) stackable(x *Item) bool {
	return x.Status == StatusMerging && (s.gatePassed == nil || s.gatePassed[x.ID])
}

func (s *Snapshot) DepsAwaitingGate(t *Item) []string {
	var out []string
	for _, id := range t.Deps {
		if x, ok := s.ByID[id]; ok && x.Status == StatusMerging && !s.stackable(x) {
			out = append(out, id)
		}
	}
	return out
}
