package queue

import "testing"

func TestFunctionLocks(t *testing.T) {
	const a = "src/user.ts:User.save"
	const b = "src/user.ts:User.load"
	if Overlap([]string{a}, []string{b}) {
		t.Fatal("independent methods")
	}
	for _, p := range []string{a, "src/user.ts", "src/*.ts", "src/**", "src/user.ts:?"} {
		if !Overlap([]string{a}, []string{p}) || !Overlap([]string{p}, []string{a}) {
			t.Fatal(p)
		}
	}
	if !Touches(&Item{Writes: []string{a}}, &Item{Reads: []string{a}}) || Touches(&Item{Writes: []string{a}}, &Item{Reads: []string{b}}) || Touches(&Item{Reads: []string{a}}, &Item{Reads: []string{a}}) {
		t.Fatal("read/write")
	}
}
