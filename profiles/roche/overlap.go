package queue

import (
	"strings"
	"sync/atomic"

	"loafer/roche/internal/pyfnmatch"
)

type scopeNames struct {
	wholeFile bool
	names     map[string]struct{}
}

func (s *scopeNames) add(name string) {
	if name == "" {
		s.wholeFile = true
		return
	}
	if s.names == nil {
		s.names = map[string]struct{}{}
	}
	s.names[name] = struct{}{}
}

func (s *scopeNames) conflicts(name string) bool {
	if s == nil {
		return false
	}
	if name == "" || s.wholeFile {
		return true
	}
	_, ok := s.names[name]
	return ok
}

type scopedPattern struct {
	pattern string
	path    string
	name    string
	glob    bool
	lead    []string
}

type overlapIndex struct {
	raw      map[string]struct{}
	paths    map[string]*scopeNames
	parents  map[string]*scopeNames
	globs    []scopedPattern
	literals []scopedPattern
}

func scopedPatterns(raw string) []scopedPattern {
	path, name := Scope(raw)
	expanded := pyfnmatch.ExpandBraces(path)
	out := make([]scopedPattern, 0, len(expanded))
	for _, p := range expanded {
		p = strings.TrimPrefix(p, "./")
		if pyfnmatch.HasMeta(p) || p == "" {
			out = append(out, scopedPattern{pattern: p, name: name, glob: true, lead: leadingSegments(p)})
			continue
		}
		out = append(out, scopedPattern{pattern: p, path: strings.TrimSuffix(p, "/"), name: name})
	}
	return out
}

func leadingSegments(path string) []string {
	parts := strings.Split(path, "/")
	for i, part := range parts {
		if pyfnmatch.HasMeta(part) {
			return parts[:i]
		}
	}
	return parts
}

func addName(set map[string]*scopeNames, path, name string) {
	names := set[path]
	if names == nil {
		names = &scopeNames{}
		set[path] = names
	}
	names.add(name)
}

func newOverlapIndex(patterns []string) *overlapIndex {
	ix := &overlapIndex{
		raw:     make(map[string]struct{}, len(patterns)),
		paths:   make(map[string]*scopeNames, len(patterns)),
		parents: map[string]*scopeNames{},
	}
	for _, raw := range patterns {
		if _, seen := ix.raw[raw]; seen {
			continue
		}
		ix.raw[raw] = struct{}{}
		for _, p := range scopedPatterns(raw) {
			if p.glob {
				ix.globs = append(ix.globs, p)
				continue
			}
			p.lead = strings.Split(p.path, "/")
			ix.literals = append(ix.literals, p)
			addName(ix.paths, p.path, p.name)
			for i := strings.LastIndexByte(p.path, '/'); i >= 0; i = strings.LastIndexByte(p.path[:i], '/') {
				addName(ix.parents, p.path[:i], p.name)
			}
		}
	}
	return ix
}

func (ix *overlapIndex) containsLiteral(p scopedPattern) bool {
	if ix.parents[p.path].conflicts(p.name) || ix.paths[p.path].conflicts(p.name) {
		return true
	}
	for i := strings.LastIndexByte(p.path, '/'); i >= 0; i = strings.LastIndexByte(p.path[:i], '/') {
		if ix.paths[p.path[:i]].conflicts(p.name) {
			return true
		}
	}
	return false
}

func (ix *overlapIndex) overlaps(other *overlapIndex) bool {
	if len(ix.raw) < len(other.raw) {
		ix, other = other, ix
	}
	for raw := range other.raw {
		if _, same := ix.raw[raw]; same {
			return true
		}
	}
	for _, p := range other.literals {
		if ix.containsLiteral(p) || anyPatternOverlaps(p, ix.globs) {
			return true
		}
	}
	for _, p := range other.globs {
		if anyPatternOverlaps(p, ix.globs) || anyPatternOverlaps(p, ix.literals) {
			return true
		}
	}
	return false
}

func anyPatternOverlaps(p scopedPattern, others []scopedPattern) bool {
	for _, q := range others {
		if p.name != "" && q.name != "" && p.name != q.name || !leadsCompatible(p.lead, q.lead) {
			continue
		}
		for _, x := range expandPattern(p.pattern) {
			for _, y := range expandPattern(q.pattern) {
				if patternsOverlapExpanded(x, y) {
					return true
				}
			}
		}
	}
	return false
}

func leadsCompatible(a, b []string) bool {
	for i := 0; i < len(a) && i < len(b); i++ {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func Overlap(a, b []string) bool {
	if len(a) == 0 || len(b) == 0 {
		return false
	}
	return newOverlapIndex(a).overlaps(newOverlapIndex(b))
}

type lazyIndex struct{ built atomic.Pointer[overlapIndex] }

func (l *lazyIndex) of(patterns []string) *overlapIndex {
	if ix := l.built.Load(); ix != nil {
		return ix
	}
	ix := newOverlapIndex(patterns)
	l.built.Store(ix)
	return ix
}

func Touches(t, u *Item) bool {
	if len(t.Writes) > 0 && len(u.Writes) > 0 && t.writesIndex.of(t.Writes).overlaps(u.writesIndex.of(u.Writes)) {
		return true
	}
	if len(t.Writes) > 0 && len(u.Reads) > 0 && t.writesIndex.of(t.Writes).overlaps(u.readsIndex.of(u.Reads)) {
		return true
	}
	return len(t.Reads) > 0 && len(u.Writes) > 0 && t.readsIndex.of(t.Reads).overlaps(u.writesIndex.of(u.Writes))
}
