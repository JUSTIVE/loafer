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
