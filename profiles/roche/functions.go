package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"loafer/roche/internal/gitdiff"
	"loafer/roche/internal/queue"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

// The same AST verifier checks the worker commit and the cumulative gate result.
func functionChanges(repo, base, head string, writes []string) ([]string, error) {
	binary, err := os.Executable()
	if err != nil {
		return nil, err
	}
	payload, err := json.Marshal(map[string]any{"base": base, "head": head, "writes": writes})
	if err != nil {
		return nil, err
	}
	cmd := exec.Command("node", filepath.Join(filepath.Dir(binary), "functions.cjs"))
	cmd.Dir = repo
	cmd.Stdin = bytes.NewReader(payload)
	var stderr bytes.Buffer
	cmd.Stderr = &stderr
	data, err := cmd.Output()
	if err != nil {
		return nil, fmt.Errorf("함수 범위 검증 실패: %w %s", err, stderr.String())
	}
	var changes []string
	if err = json.Unmarshal(data, &changes); err != nil {
		return nil, err
	}
	for _, w := range writes {
		if !strings.Contains(w, ":") {
			continue
		}
		for _, change := range changes {
			matched := false
			for _, allowed := range writes {
				if queue.MatchPath(change, allowed) {
					matched = true
					break
				}
			}
			if !matched {
				return nil, fmt.Errorf("허용 범위 밖 변경: %s", change)
			}
		}
		break
	}
	return changes, nil
}

func submittedScopes(repo, branch string, writes, files []string, narrowed bool) ([]string, bool) {
	scoped := false
	for _, w := range writes {
		if strings.Contains(w, ":") {
			scoped = true
			break
		}
	}
	if !narrowed {
		if scoped {
			exitMessage("함수 범위 검증에 필요한 변경이 없습니다")
		}
		return files, false
	}
	needsAST := scoped
	for _, file := range files {
		switch filepath.Ext(file) {
		case ".js", ".ts", ".jsx", ".tsx", ".mjs", ".mts", ".cjs", ".cts":
			needsAST = true
		}
	}
	if !needsAST {
		return files, true
	}
	base, err := gitdiff.MergeBase(repo, branch)
	if err != nil {
		exitMessage(err.Error())
	}
	changes, err := functionChanges(repo, base, branch, writes)
	if err != nil {
		if !scoped {
			fmt.Fprintln(os.Stderr, "자동 분석 불가. 파일 전체 잠금 유지", err)
			return files, true
		}
		exitMessage(err.Error())
	}
	byPath := map[string][]string{}
	for _, change := range changes {
		file, _ := queue.Scope(change)
		byPath[file] = append(byPath[file], change)
	}
	var out []string
	for _, file := range files {
		if len(byPath[file]) == 0 {
			out = append(out, file)
		} else {
			out = append(out, byPath[file]...)
		}
	}
	return out, true
}
