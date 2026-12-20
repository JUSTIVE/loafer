package gitx

import (
	"strings"
	"time"
)

// LandingConflicts lists uncommitted files in repo that a fast-forward from base to head would touch.
func LandingConflicts(repo, base, head string) ([]string, error) {
	incoming, err := Output(repo, 60*time.Second, "diff", "--name-only", "--no-renames", "-z", base, head)
	if err != nil {
		return nil, err
	}
	files := nulSeparated(incoming)
	if len(files) == 0 {
		return nil, nil
	}
	args := []string{"--literal-pathspecs", "status", "--porcelain", "--no-renames", "--untracked-files=all", "-z", "--"}
	status, err := Output(repo, 60*time.Second, append(args, files...)...)
	if err != nil {
		return nil, err
	}
	var conflicts []string
	for _, entry := range nulSeparated(status) {
		conflicts = append(conflicts, entry[3:])
	}
	return conflicts, nil
}

func nulSeparated(out string) []string {
	return strings.FieldsFunc(out, func(r rune) bool { return r == 0 })
}
