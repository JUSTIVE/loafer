package main

import (
	"context"
	"testing"
	"time"
)

func TestArchitectQueue(t *testing.T) {
	env := newTestEnv(t, map[string][]map[string]any{"web": {
		{"id": "W-001", "status": "queued", "arch": "pending", "priority": 3, "title": "later"},
		{"id": "W-002", "status": "queued", "arch": "pending", "priority": 2, "title": "first"},
		{"id": "W-003", "status": "blocked", "hold": true, "arch": "pending", "priority": 1},
	}})
	script := env.writeScript(t, "arch.sh", `#!/bin/bash
[[ "$DISPATCH_MODE" == architect && "$DISPATCH_TICKET_ID" == W-002 && "$DISPATCH_PROMPT" == *"q approve W-002"* ]] || exit 4
`)
	d := NewDaemon(env.config(1, script))
	d.cfg.TriageCooldown = time.Hour
	d.Run(context.Background(), true)
	if len(d.recent) != 1 || d.recent[0].ExitCode != 0 || d.recent[0].Mode != ModeArchitect || d.recent[0].Outcome != "queued" {
		t.Fatal(d.recent)
	}
	if next := d.nextArchitect(d.loadSnapshot(), nil); next == nil || next.ID != "W-001" {
		t.Fatal(next)
	}
}
