#!/bin/bash
set -eu
profile=$(cd "$(dirname "$0")" && pwd)
export ROCHE_MAIN_REPO="${ROCHE_MAIN_REPO:-$(cat "$profile/repo")}"
export ROCHE_WT_ROOT="${ROCHE_WT_ROOT:-$ROCHE_MAIN_REPO-wt}"
export Q_REPO_ROOT="${Q_REPO_ROOT:-$ROCHE_MAIN_REPO}"
export Q_QUEUE_DIR="${Q_QUEUE_DIR:-$profile/queue}"
export LOAFER_Q="$profile/current/bin/q"
export Q_WT_SH="$profile/current/bin/wt.sh"
export ROCHE_DISPATCH_Q="$LOAFER_Q" ROCHE_DISPATCH_WT="$Q_WT_SH" ROCHE_DAEMON_WT="$Q_WT_SH"
export ROCHE_MQ_PARALLEL="${ROCHE_MQ_PARALLEL:-2}" ROCHE_PMG_REMOTE="${ROCHE_PMG_REMOTE:-1}"
export ROCHE_DISPATCH_MAX="${ROCHE_DISPATCH_MAX:-12}"
if [[ "$1" == dispatchd ]]; then
  export ROCHE_DISPATCH_CMD="${ROCHE_DISPATCH_CMD:-$profile/supervised-worker}"
  export LOAFER_TRIAGE="${LOAFER_TRIAGE:-on}"
fi
if [[ "$1" == q && "$Q_QUEUE_DIR" == "$profile/queue" ]]; then
  export ROCHE_MQ_LOGS="${ROCHE_MQ_LOGS:-$ROCHE_WT_ROOT/_logs}"
fi
case "$1" in
  q|dispatchd|merged|boardd|wt.sh) name=$1;shift;exec "$profile/current/bin/$name" "$@" ;;
  limit) [[ "${2:-}" =~ ^[1-9][0-9]?$ ]] && (( $2 <= 64 )) || exit 2
    printf '%s\n' "$2" > "$ROCHE_WT_ROOT/_locks/loafer.limit.$$"
    mv "$ROCHE_WT_ROOT/_locks/loafer.limit.$$" "$ROCHE_WT_ROOT/_locks/loafer.limit" ;;
  supervisor) [[ "${2:-}" == claude || "${2:-}" == codex ]] || exit 2
    printf '%s\n' "$2" > "$profile/supervisor.$$"
    mv "$profile/supervisor.$$" "$profile/supervisor" ;;
  *) echo "사용법: profile.sh q|dispatchd|merged|boardd|wt.sh|limit|supervisor ..." >&2;exit 2 ;;
esac
