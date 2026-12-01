#!/usr/bin/env bash
# One-way sync of the project source to the benchmark VM (run on the workstation).
#
#   bench/scripts/sync-to-vm.sh            # dry run: lists every change and deletion, changes nothing
#   bench/scripts/sync-to-vm.sh --apply    # performs the sync, then verifies that nothing differs any more
#
# Never transferred and never deleted on the VM (rsync does not delete excluded paths): .private/, results/
# (workstation results stay local, VM results stay on the VM), node_modules, build output, caches, profiles,
# OS/editor/assistant files and secrets. .git is transferred so that each run records the exact commit.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
HOST=${NBB_VM_HOST:-benchmark-linux}
DEST=${NBB_VM_PATH:-/srv/nbb/repo}
[[ "$DEST" == /*/* && "$DEST" != *..* ]] || { echo "refusing destination '$DEST'" >&2; exit 2; }
EXCLUDES=(
  --exclude '/.private/' --exclude '/results/'
  --exclude 'node_modules/' --exclude 'dist/' --exclude '*.tsbuildinfo'
  --exclude '*.cpuprofile' --exclude '*.heapprofile' --exclude '*.heapsnapshot'
  --exclude '.DS_Store' --exclude '._*' --exclude '.vscode/' --exclude '.idea/'
  --exclude '.claude/' --exclude 'CLAUDE.local.md'
  --exclude '.env' --exclude '.env.*' --exclude '.npmrc' --exclude '*.pem' --exclude '*.key'
)
cd "$ROOT"
changes() { rsync -a --delete --dry-run --itemize-changes "${EXCLUDES[@]}" ./ "$HOST:$DEST/" | grep -v '^\.d' || true; }

if [[ -n "$(git status --porcelain)" ]]; then echo "note: uncommitted changes — runs will record git.dirty=true"; fi
if [[ "${1:-}" != "--apply" ]]; then
  list=$(changes)
  echo "$list" | sed -n '1,60p'
  echo "---"
  echo "dry run: $(echo "$list" | grep -c . || true) change(s), of which $(echo "$list" | grep -c '^\*deleting' || true) deletion(s) on $HOST:$DEST"
  echo "excluded (never sent, never deleted): .private/ results/ node_modules/ dist/ caches profiles secrets editor/OS files"
  echo "apply with: $0 --apply"
  exit 0
fi
rsync -a --delete "${EXCLUDES[@]}" ./ "$HOST:$DEST/"
left=$(changes)
if [[ -n "$left" ]]; then echo "still differs after sync:" >&2; echo "$left" >&2; exit 1; fi
ssh -o BatchMode=yes "$HOST" "test ! -e '$DEST/.private' && echo 'VM: in sync; no .private; results kept:' \$(ls '$DEST/results' 2>/dev/null | tr '\n' ' ')"
