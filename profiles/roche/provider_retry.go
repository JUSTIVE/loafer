package main

import (
	"os"
	"strings"
	"time"
)

func providerUnavailable(r workerResult) bool {
	if r.TimedOut || r.ExitCode == 0 {
		return false
	}
	if r.ExitCode == 75 {
		return true
	}
	f, err := os.Open(r.Log)
	if err != nil {
		return false
	}
	defer f.Close()
	stat, err := f.Stat()
	if err != nil {
		return false
	}
	buf := make([]byte, 4096)
	n, _ := f.ReadAt(buf, max(0, stat.Size()-4096))
	for _, line := range strings.Split(strings.ToLower(string(buf[:n])), "\n") {
		if strings.HasPrefix(line, "error:") && (strings.Contains(line, "usage limit") || strings.Contains(line, "insufficient_quota") || strings.Contains(line, "refresh token") || strings.Contains(line, "quota exceeded")) {
			return true
		}
	}
	return false
}

func (d *Daemon) deferProvider(r workerResult) {
	d.retryAfter = d.now().Add(15 * time.Minute)
	d.logf("%s 실행기 한도·인증 오류. %s 재시도", r.ID, d.retryAfter.Local().Format(time.RFC3339))
}
