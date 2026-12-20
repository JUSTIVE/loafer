package main

import (
	"fmt"
	"loafer/roche/internal/queue"
	"path/filepath"
)

const ModeArchitect WorkerMode = "architect"

func archHash(t *queue.Item) string {
	return hashBlockedOn(fmt.Sprintf("architect:%s:%s:%v:%v", t.Get("title"), t.Get("brief"), t.Get("writes"), t.Deps))
}

func (d *Daemon) nextArchitect(s *queue.Snapshot, failed map[string]bool) *queue.Item {
	if !d.cfg.QueueSet["web"] || d.activeWorkerCount(ModeArchitect) >= triageLimit(d.cfg.MaxWorkers) {
		return nil
	}
	var best *queue.Item
	attempts := loadTriageState(d.cfg.TriageStateFile)
	for _, t := range s.ByID {
		if t.Queue != "web" || t.Status != queue.StatusQueued || t.Hold || t.Get("arch") != "pending" || failed[t.ID] {
			continue
		}
		if _, busy := d.workers[t.ID]; busy {
			continue
		}
		if !canTriage(attempts, "arch:"+t.ID, archHash(t), d.now(), d.cfg.TriageMaxAttempts, d.cfg.TriageCooldown) {
			continue
		}
		if best == nil || queue.DispatchLess(t, best) || (!queue.DispatchLess(best, t) && t.ID < best.ID) {
			best = t
		}
	}
	return best
}

func (d *Daemon) architectPrompt(id, show string) string {
	return fmt.Sprintf(`로체 dev-architect로서 %s 한 건만 검토한다. 루트 %s 의 CLAUDE.md와 .claude/agents/dev-architect.md를 읽고 최신 지시와 선행 결과, 실제 에셋 존재 여부, 함수별 쓰기 범위와 검증 계획을 대조한다.
큐 명령은 %s/tools/queue/q 절대 경로로 실행한다. 구현, start, submit, 소스 변경과 직접 병합은 금지한다.
검토 기록(근거, 모듈 경계, 쓰기 범위, 시험 계획)을 %s 에 저장한다. 결정 직전 q arch와 q show로 아직 queued 및 pending인지 확인한다. 변경됐으면 중단한다.
승인 가능할 때만 필요한 q edit 후 q approve %s --result "검토 요약과 기록 경로"를 마지막에 실행한다. 분할은 q add --auto-id로 자식 티켓을 만들고 원본 중복 구현을 막는다. 반려나 누락 자산·사람 결정 대기는 q block %s --on "구체적 사유" --hold 로 기록한다. 선행 병합만 기다리면 --wait-for 티켓번호를 붙인다. 검토 없이 자동 승인하지 않는다.
%s`, id, d.cfg.MainRepo, d.cfg.MainRepo, filepath.Join(d.cfg.WorkerLogsDir, id+".arch.md"), id, id, show)
}
