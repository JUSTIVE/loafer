# Loafer

로컬 프로젝트용 보드입니다. Node 24 이상과 Bun을 사용합니다.

```sh
bun install
bun run gate
bun run boardd start
```

http://127.0.0.1:4317 에서 보드를 엽니다. boardd는 빌드한 화면과 API를 함께 제공합니다. macOS 외 환경에서는 bun run server로 직접 실행합니다. 개발 중에는 이 서버를 켠 상태에서 bun run dev를 사용하세요. Vite는 /api 요청을 로컬 서버에 전달합니다.

웹 편집은 POST /api/board로 전송됩니다. 서버가 버전과 의존성을 검사한 뒤 SQLite에 기록합니다. CLI와 데몬도 같은 저장 모듈을 사용합니다. 브라우저는 /api/events의 SSE로 전체 상태를 수신하며 재연결 시 최신 스냅샷을 받습니다. 테마만 브라우저에 저장합니다.

 첫 실행 시 project.json을 읽어 .loafer.db를 만듭니다. 다른 프로젝트는 초기 파일의 name, menus, tickets를 바꾸고 별도 LOAFER_DB 경로로 시작하세요. 백업할 때는 서버와 러너를 중지하고 DB를 복사하세요.

사이드바 메뉴 추가로 분류별 보드를 추가합니다. 카드에서 선행 티켓과 작업 경로를 지정합니다. 결정은 결과를 기록하고 완료로 바꾸면 후속 작업이 풀립니다. 대기 중인 작업은 조건이 맞으면 자동으로 준비로 이동합니다. 경로가 비어 있으면 진행 중인 모든 작업과 충돌하는 것으로 봅니다.

```sh
bun run q
bun run q add '검색 개선' '{"area":"웹","paths":"src/","deps":[1]}'
bun run q edit 11 '{"status":"done"}'
```

## 자동 투입

GitHub origin의 main 브랜치, 로그인된 gh와 Codex CLI가 필요합니다. 첫 커밋과 원격 브랜치가 준비된 후 신뢰하는 로컬 프로젝트에서만 실행하세요. 자동 투입을 허용한 작업은 실제로 Codex를 실행하고 브랜치를 푸시해 PR을 만듭니다.

```sh
bun run dispatchd start
bun run merged start
```

세 서비스는 프로젝트별 macOS launchd 로그인 세션에서 동작합니다. 설정과 로그는 .loafer-services 안에 둡니다. 로그아웃 뒤에는 다시 start가 필요합니다. status, log, stop을 각각 지원합니다. 예를 들어 bun run merged status로 확인합니다. 자동화 데몬은 pause, resume, run, once도 지원합니다. pause는 신규 처리만 중지합니다. 실행 중인 작업이 끝난 뒤 stop하세요. 설정 변경 시 stop하고 새 환경 변수로 start합니다.

기본 워커는 worker.js이며 LOAFER_WORKER로 교체할 수 있습니다. 10초마다 의존성과 경로를 검사하며 MAX_WORKERS 기본값은 4입니다. 작업별 .loafer-work 워크트리에서 실행하고 지정 경로 밖의 변경은 커밋 전에 거부합니다. 워크트리는 검토용으로 남습니다. 다른 실행 파일을 지정하면 첫 인자로 티켓 JSON을 받아 표준 출력에 PR 번호만 반환해야 합니다.

AUTO_MERGE=1을 추가하면 BASE_BRANCH(기본 main), PR 승인, 모든 보고된 체크 성공, CLEAN 상태, 확인한 커밋 일치를 요구한 뒤 squash 병합합니다. 체크가 없으면 대기합니다. GitHub에서 병합 완료를 확인한 뒤 후속 작업이 풀립니다. 실패한 티켓은 막힘 사유와 기존 PR을 검토하고 재투입하세요. 중단된 자동 작업은 dispatchd 재시작 시 막힘으로 전환합니다. 기존 워크트리와 원격 PR을 점검한 뒤 재투입하세요.
