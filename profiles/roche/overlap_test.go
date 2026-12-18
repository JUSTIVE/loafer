package queue

import (
	"fmt"
	"math/rand"
	"testing"
)

func pairwiseOverlap(a, b []string) bool {
	for _, x := range a {
		for _, y := range b {
			if x == y || PatternsOverlap(x, y) {
				return true
			}
		}
	}
	return false
}

func TestOverlapMatchesPairwise(t *testing.T) {
	rng := rand.New(rand.NewSource(1))
	segments := []string{"a", "b", "a.ts", "b.ts", "a*", "*.ts", "*", "**", "?", "[ab]", "[!a]", "[", "{a,b}", "{a,b*}", "{a", "한글", ""}
	plain := []string{"a", "b", "a.ts", "b.ts", "한글"}
	scopes := []string{"", "", "", ":f", ":g", ":C.m", ":*"}
	pattern := func() string {
		from := segments
		if rng.Intn(2) == 0 {
			from = plain
		}
		s := ""
		if rng.Intn(8) == 0 {
			s = "./"
		}
		for i, n := 0, 1+rng.Intn(4); i < n; i++ {
			if i > 0 {
				s += "/"
			}
			s += from[rng.Intn(len(from))]
		}
		if rng.Intn(6) == 0 {
			s += "/"
		}
		return s + scopes[rng.Intn(len(scopes))]
	}
	list := func() []string {
		out := make([]string, rng.Intn(4))
		for i := range out {
			out[i] = pattern()
		}
		return out
	}
	seen := map[bool]int{}
	for i := 0; i < 300000; i++ {
		a, b := list(), list()
		want := pairwiseOverlap(a, b)
		seen[want]++
		if got := Overlap(a, b); got != want {
			t.Fatalf("Overlap(%q, %q) = %v, want %v", a, b, got, want)
		}
	}
	if seen[true] < 1000 || seen[false] < 1000 {
		t.Fatalf("unbalanced cases: %v", seen)
	}
}

func BenchmarkOverlapLargeDisjoint(b *testing.B) {
	shots := func(dir string, n int) []string {
		out := make([]string, n)
		for i := range out {
			out[i] = fmt.Sprintf("docs/art/reviews/%s/step-%d/shot.png", dir, i)
		}
		return out
	}
	left, right := shots("left", 13778), shots("right", 8682)
	for b.Loop() {
		if Overlap(left, right) {
			b.Fatal("disjoint lists overlap")
		}
	}
}
