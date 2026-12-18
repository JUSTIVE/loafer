package queue

import (
	"regexp"
	"strings"
)

var functionPattern = regexp.MustCompile(`^([^:*?{}\[\]]+\.[cm]?[jt]sx?):([a-zA-Z_$][a-zA-Z0-9_$]*(?:\.[a-zA-Z_$][a-zA-Z0-9_$]*)?)$`)

func Scope(s string) (string, string) {
	s = strings.TrimPrefix(s, "./")
	if !strings.Contains(s, ":") {
		return s, ""
	}
	if m := functionPattern.FindStringSubmatch(s); m != nil {
		return m[1], m[2]
	}
	file, _, _ := strings.Cut(s, ":")
	return file, ""
}
