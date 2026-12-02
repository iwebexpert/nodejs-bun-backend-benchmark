#!/usr/bin/env bash
# Unattended study on Linux. The orchestrator runs as a transient systemd unit, so it is independent of SSH
# sessions, terminals and the machine that started it; it resumes from results/<id>/study-state.json.
#
#   bench/scripts/study-linux.sh start  <study-id> [profile]   # start (or resume after stop/crash/reboot)
#   bench/scripts/study-linux.sh status <study-id>             # unit state, stages, harness progress, issues
#   bench/scripts/study-linux.sh log    <study-id>             # follow the orchestrator log
#   bench/scripts/study-linux.sh stop                          # graceful stop: SIGTERM → harness removes its containers
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
UNIT=nbb-study
cmd=${1:-help}
id=${2:-}
profile=${3:-bench/study-profiles/amd-ryzen.json}
need_id() { [ -n "$id" ] || { echo "study id required" >&2; exit 2; }; }
case "$cmd" in
  start|resume)
    need_id
    if systemctl is-active --quiet "$UNIT"; then echo "$UNIT is already running" >&2; exit 1; fi
    systemctl reset-failed "$UNIT" 2>/dev/null || true
    systemd-run --unit "$UNIT" --collect --working-directory "$ROOT" \
      -p KillMode=mixed -p TimeoutStopSec=150 --setenv=PATH="$PATH" --setenv=HOME="${HOME:-/root}" \
      node bench/src/study/run-study.ts --id "$id" --profile "$profile"
    echo "started $UNIT for results/$id (profile $profile)"
    ;;
  status)
    systemctl --no-pager --lines=0 status "$UNIT" 2>/dev/null | sed -n '1,4p' || echo "$UNIT: not running"
    if [ -n "$id" ] && [ -f "$ROOT/results/$id/study-state.json" ]; then
      node -e '
        const s = require(process.argv[1]);
        console.log(`study ${s.id}: ${s.status}, stage ${s.stage}, deadline ${s.deadline}`);
        for (const [n, st] of Object.entries(s.stages)) console.log(`  ${n.padEnd(15)} ${st.status.padEnd(9)} ${st.durationMinutes ?? ""}`);
        for (const [n, h] of Object.entries(s.harness)) console.log(`  harness ${n}: ${h.runsMeasured + h.runsResumed}/${h.runsPlanned} runs, failed ${h.runsFailed.length}, excluded ${h.excludedTargets.length}, now ${h.current ?? "-"}`);
        console.log(`  issues: ${s.issues.length}`); for (const i of s.issues.slice(-5)) console.log(`    ${i}`);
      ' "$ROOT/results/$id/study-state.json"
      tail -n 1 "$ROOT/results/$id/monitor.ndjson" 2>/dev/null || true
    fi
    ;;
  log)
    need_id
    tail -n 40 -F "$ROOT/results/$id/logs/orchestrator.log"
    ;;
  stop)
    systemctl stop "$UNIT" && echo "stopped; resume with: $0 start <study-id> [profile]"
    ;;
  *)
    sed -n '2,10p' "$0"
    ;;
esac
