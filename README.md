# Loafer

로컬 프로젝트용 보드입니다. Node 26.15.1(.nvmrc)과 Bun을 사용합니다.

```sh
bun install
bun run gate
bun run boardd start
```

http://127.0.0.1:4317 에서 보드를 엽니다. boardd는 빌드한 화면과 API를 함께 제공합니다. macOS 외 환경에서는 bun run server로 직접 실행합니다. 개발 중에는 이 서버를 켠 상태에서 bun run dev를 사용하세요. Vite는 /api 요청을 로컬 서버에 전달합니다.

웹은 Relay로 /api/graphql에 조회와 편집을 요청합니다. 서버는 작업과 결정의 입력 타입을 분리하고, 버전과 의존성을 검사한 뒤 SQLite에 저장합니다. CLI와 데몬도 같은 저장 모듈을 사용합니다. 로컬 보드는 projectChanged 구독을 SSE로 받아 갱신합니다. 스키마 또는 쿼리를 변경하면 `bun run relay`로 타입과 요청을 다시 생성하세요.

첫 실행 시 project.json을 읽어 .loafer.db를 만듭니다. 티켓, 관계, 경로, 결정, 실행 이력과 서비스 설정은 별도 테이블에 저장합니다. 다른 프로젝트는 초기 파일의 name, menus, tickets를 바꾸고 별도 LOAFER_DB 경로로 시작하세요. 백업할 때는 서버와 러너를 중지하고 DB를 복사하세요.

### Roche 운영 프로필

[Loafer 보드](http://127.0.0.1:4317/?project=roche)는 조회 전용입니다. 기존 주소는 이 화면으로 연결되며 [Roche 운영 패널](http://127.0.0.1:8765/?legacy=1)에서 자동 투입을 일시 정지하거나 재개할 수 있습니다. 기존 API와 `tools/queue/q` 명령을 유지합니다.

원본 큐는 `~/.local/share/loafer/projects/roche/queue`에 있고 기존 경로는 여기에 연결됩니다. 화면이 열려 있는 동안 서버가 5초마다 변경을 확인하고 SQLite 조회 데이터와 통계를 갱신한 뒤 SSE로 알립니다. 연결이 끊기면 마지막 데이터가 유지됩니다. 프로필 없이 한 번만 가져오려면 `bun run import:roche`를 사용합니다.

Roche 저장소의 `git config --local --get loafer.profile`이 가리키는 실행 파일로 큐와 워크트리 명령을 연결합니다. `q submit`과 기존 `wt.sh pr`은 로컬 큐에 제출합니다. 역할별 승인과 원격 게이트를 거쳐 검증한 커밋만 로컬 main에 fast-forward로 반영합니다. 원격 푸시와 GitHub PR 생성은 수행하지 않습니다.

- 자동 투입 상한은 `~/.local/share/loafer/projects/roche/profile.sh limit 12`처럼 1~64로 설정합니다.
- macOS 로그인 후 외장 볼륨 접근 문제로 서비스가 시작되지 않으면 볼륨 접근 권한이 있는 터미널에서 Loafer 루트의 `python3 profiles/roche/start.py`를 실행합니다. 실행 중인 서비스는 건너뜁니다.
- `profiles/roche/build.py`는 고정된 Roche 커밋에서 도구를 빌드합니다. `python3 profiles/roche/smoke.py <빌드된-tools-경로>`로 격리된 저장소에서 병합을 검증합니다. `install.py`는 기존 큐를 백업하고 전환하는 최초 설치 전용입니다.

단계별 시간은 로컬에서는 다음 전환 시각이 기록된 구간만 집계합니다. Roche는 /api/metrics의 도구별 집계를 사용합니다. P90은 기록의 90%가 해당 시간 이내에 끝났음을 나타냅니다.

### 함수 단위 의존성

JS·TS·JSX·TSX에서 `src/cart.ts:total`은 최상위 함수 또는 함수형 변수 본문을, `src/cart.ts:Cart.add`는 클래스 메서드 본문을 지정한다. 여러 범위는 쉼표로 구분한다. 같은 파일의 다른 함수는 동시 배정할 수 있다. Roche의 `reads`와 `writes`도 같은 기준을 적용하며 읽기끼리는 충돌하지 않는다. 명시한 선행 티켓은 별도로 유지한다.

파일명만 지정하면 작업 전에는 전체 파일을 잠근다. 기본 워커와 Roche의 `q submit`은 Git 변경 전후의 구문 트리와 함수 본문 SHA-256을 비교해 변경된 함수만 잠그도록 범위를 좁힌다. 함수 추가·삭제, 시그니처·공유 선언 변경, 분석 불가 파일은 파일 단위로 유지한다. 함수 지정 작업이 범위를 벗어나면 제출 또는 병합 검증이 실패한다. 다른 함수 호출에 따른 의존은 Roche의 `reads` 또는 티켓 선행 조건에 명시한다.

사이드바 메뉴 추가로 분류별 보드를 추가합니다. 카드에서 선행 티켓과 작업 경로를 지정합니다. 결정은 결과를 기록하고 완료로 바꾸면 후속 작업이 풀립니다. 대기 중인 작업은 조건이 맞으면 자동으로 준비로 이동합니다. 경로가 비어 있으면 진행 중인 모든 작업과 충돌하는 것으로 봅니다.

```sh
bun run q
bun run q add '검색 개선' '{"area":"웹","paths":"src/","deps":[1]}'
bun run q edit 11 '{"status":"done"}'
```

## 자동 투입

로컬 Git 기준 브랜치와 로그인된 Codex CLI가 필요합니다. 첫 커밋을 만든 후 신뢰하는 로컬 프로젝트에서만 실행하세요. 새 작업은 기본적으로 자동 투입됩니다. 쓰기 경로를 지정하고 선행 조건이 충족되면 Codex가 실행됩니다. 수동으로 처리하려면 체크를 해제하거나 CLI에서 `"auto":false`를 지정하세요. 결정은 자동 투입하지 않습니다. 기본 워커는 로컬 커밋을 만들며, merged가 검증 통과 후 순서대로 로컬 기준 브랜치에 병합합니다. 원격 저장소는 사용하지 않습니다.

```sh
bun run dispatchd start
bun run merged start
```

세 서비스는 프로젝트별 macOS launchd 로그인 세션에서 동작합니다. 설정과 로그는 .loafer-services 안에 둡니다. 로그아웃 뒤에는 다시 start가 필요합니다. status, log, stop을 각각 지원합니다. 예를 들어 bun run merged status로 확인합니다. 자동화 데몬은 pause, resume, run, once도 지원합니다. pause는 신규 처리만 중지합니다. 실행 중인 작업이 끝난 뒤 stop하세요. 설정 변경 시 stop하고 새 환경 변수로 start합니다.

기본 워커는 worker.js이며 LOAFER_WORKER로 교체할 수 있습니다. 10초마다 의존성과 경로를 검사하며 MAX_WORKERS 기본값은 4입니다. 작업별 .loafer-work 워크트리에서 실행하고 지정 경로 밖의 변경은 커밋 전에 거부합니다. 워크트리는 검토용으로 남습니다. 다른 실행 파일을 지정하면 첫 인자로 티켓 JSON을 받아 표준 출력에 localBranch(loafer/로 시작), worktree(절대 경로), head(커밋 해시)를 담은 JSON을 반환해야 합니다.

로컬 자동 병합은 기본으로 켜집니다. BASE_BRANCH(기본 main)가 체크아웃되어 있고 추적 파일과 스테이징 영역이 깨끗하면 검증한 트리를 로컬 병합 커밋으로 반영합니다. 기준이 바뀌면 다시 검증합니다. AUTO_MERGE=0으로 시작하면 검증까지만 진행합니다. 중단된 자동 작업은 dispatchd 재시작 시 막힘으로 전환합니다. 기존 워크트리와 커밋을 확인한 후 재투입하세요.

## 병렬 검증과 병합

자동 투입 한도와 검증 슬롯은 별개입니다. 칸반 또는 대시보드의 −/+ 버튼이나 `bun run dispatchd limit 3`으로 한도를 저장합니다. 다음 투입부터 적용하며 이미 실행 중인 워커는 유지합니다. 저장된 값은 MAX_WORKERS보다 우선합니다.

검증 설정은 프로젝트 루트의 loafer.gates.json에 둡니다. LOAFER_GATES로 다른 파일을 지정할 수 있습니다. slots는 기본 4, timeoutSeconds는 검증 한 건의 제한 시간입니다. LOAFER_MQ_PARALLEL이 있으면 slots보다 우선합니다. 각 run은 셸을 거치지 않는 실행 파일과 인자 배열입니다. paths는 변경 파일 중 하나라도 일치할 때 실행하는 선택적 glob 배열입니다. 모든 단계가 제외되면 병합을 중단합니다. 다음은 Python 프로젝트 예시입니다.

```json
{
  "slots": 3,
  "timeoutSeconds": 600,
  "steps": [
    {"name":"diff", "run":["git","diff","--check","HEAD^","HEAD"]},
    {"name":"test", "paths":["**/*.py","pyproject.toml"], "run":["uv","run","pytest"]}
  ]
}
```

Git 2.38 이상이 필요합니다. 검증은 앞선 변경을 누적한 임시 커밋을 별도 워크트리에서 실행합니다. LOAFER_MERGE_SLOT, LOAFER_TICKET, LOAFER_GATE_BASE, TMPDIR를 각 단계에서 사용할 수 있습니다. 신뢰하는 프로젝트에서만 실행하세요. 워크트리와 캐시는 분리되지만 검증 명령은 로컬 사용자 권한으로 동작합니다.

진행 중이거나 검증된 작업의 순서를 고정하고 새 작업은 우선순위와 대기 순서로 정렬합니다. 앞선 작업과 쓰기 경로가 겹치면 해당 위치에서 추가 검증을 멈춥니다. 검증 완료 시 슬롯은 반환되며 로컬 자동 병합은 선두만 가능합니다. 기준 트리, 결과 트리, 선택한 단계가 같으면 통과 기록을 재사용합니다. 실패한 작업은 막힘으로 전환하고 그 변경을 포함한 후속 검증을 취소합니다. 로그는 .loafer-services 아래에 저장하며 상세 화면에서 최근 출력을 확인할 수 있습니다.
