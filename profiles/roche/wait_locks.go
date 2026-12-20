package queue

func (s *Snapshot) waitsFor(u, t *Item) bool {
	if t == nil {
		return false
	}
	for _, id := range append([]string{u.StackedOn}, u.WaitFor...) {
		if id == "" {
			continue
		}
		if id == t.ID {
			return true
		}
		if x, ok := s.ByID[id]; ok && s.reaches(x, t.ID) {
			return true
		}
	}
	return s.reaches(u, t.ID)
}

func (s *Snapshot) MergeWaitFinished(t *Item) bool {
	if t.Status != StatusBlocked || !t.Hold || len(t.WaitFor) == 0 {
		return false
	}
	for _, ids := range [][]string{t.WaitFor, t.Deps} {
		for _, id := range ids {
			if x := s.ByID[id]; x == nil || x.Status != StatusDone {
				return false
			}
		}
	}
	return t.StackedOn == "" || (s.ByID[t.StackedOn] != nil && s.ByID[t.StackedOn].Status == StatusDone)
}
