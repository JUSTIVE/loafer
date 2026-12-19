package main

import (
	"context"
	"testing"
	"time"
)

func TestQuotaRetry(t *testing.T) {
	env := newTestEnv(t, map[string][]map[string]any{"qa": {{"id": "Q-001", "status": "queued", "priority": 1, "title": "retry", "writes": []string{"docs/qa/a.md"}}}})
	script := env.writeScript(t, "quota.sh", "#!/bin/bash\necho 'ERROR: You’ve hit your usage limit.'\nexit 1\n")
	d := NewDaemon(env.config(1, script))
	d.Run(context.Background(), true)
	if s, _ := env.readStatus(t, "qa", "Q-001"); s != "queued" || !d.retryAfter.After(d.now()) {
		t.Fatal(s, d.retryAfter)
	}
	d.dispatch(context.Background())
	if len(d.workers) != 0 {
		t.Fatal("대기 중 재투입")
	}
	d.recordDone(workerResult{ID: "Q-001", Mode: ModeTriage, ExitCode: 75, FinishedAt: time.Now()})
	if len(loadTriageState(d.cfg.TriageStateFile)) != 0 {
		t.Fatal("분류 횟수 소진")
	}
}
