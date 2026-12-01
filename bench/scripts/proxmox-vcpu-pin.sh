#!/usr/bin/env bash
# Optional per-vCPU pinning of a running Proxmox VE guest for the AMD study. Run ON THE PROXMOX HOST as root, by
# the operator — the benchmark never changes the host. Nothing persists: a guest restart drops the pinning.
#
#   proxmox-vcpu-pin.sh plan    <vmid>   # checks + current affinities + planned mapping (changes nothing)
#   proxmox-vcpu-pin.sh pin     <vmid>   # save every thread's affinity, pin, verify; rolls back on any error
#   proxmox-vcpu-pin.sh verify  <vmid>   # compare the current affinities with the planned mapping
#   proxmox-vcpu-pin.sh restore <vmid>   # restore the saved affinities exactly and verify
#
# Host: 8 cores / 16 threads, thread i and i+8 share core i (verified before pinning). Guest: 14 vCPUs.
#   guest vCPU 2,3 (benchmark server)          → host 2,3   — their SMT siblings 10,11 stay unused
#   guest vCPU 6-11 (load generator)           → host 4,5,6,7,12,13
#   guest vCPU 0,1,4,5,12,13 (OS, dockerd, harness) → host 0,1,8,9,14,15
#   QEMU service threads (main loop, I/O threads, workers, vhost) → host 0,1,8,9; threads created later inherit it
set -euo pipefail

MAP=(0 1 2 3 8 9 4 5 6 7 12 13 14 15) # index = guest vCPU, value = host CPU
SERVICE_CPUS="0,1,8,9"
HOST_CPUS=16
STATE_DIR=/root/nbb-vcpu-pin
PIDFILE_DIR=/run/qemu-server
# Test hooks only (used to test this script against a simulated QEMU process); never set them on the host.
if [[ -n "${PIN_TEST_MAP:-}" ]]; then
  read -ra MAP <<<"$PIN_TEST_MAP"; SERVICE_CPUS=$PIN_TEST_SERVICE_CPUS; STATE_DIR=$PIN_TEST_STATE_DIR; PIDFILE_DIR=$PIN_TEST_PIDFILE_DIR
fi

cmd=${1:-}
vmid=${2:-}
[[ "$cmd" =~ ^(plan|pin|verify|restore)$ && "$vmid" =~ ^[0-9]+$ ]] || { sed -n '2,9p' "$0"; exit 2; }
[[ $(id -u) -eq 0 ]] || { echo "run as root on the Proxmox host" >&2; exit 2; }
STATE="$STATE_DIR/vm$vmid.affinity"

die() { echo "ERROR: $*" >&2; exit 1; }

# "0-3,8" → "0 1 2 3 8" (sorted, unique) so that lists can be compared exactly
expand() {
  local out=() part a b
  IFS=',' read -ra parts <<<"$1"
  for part in "${parts[@]}"; do
    if [[ "$part" == *-* ]]; then a=${part%-*}; b=${part#*-}; for ((i = a; i <= b; i++)); do out+=("$i"); done
    else out+=("$part"); fi
  done
  printf '%s\n' "${out[@]}" | sort -n | uniq | tr '\n' ' ' | sed 's/ $//'
}
affinity() { taskset -pc "$1" 2>/dev/null | sed -n 's/.*list: //p'; }

qemu_pid() {
  local pid
  pid=$(cat "$PIDFILE_DIR/$vmid.pid" 2>/dev/null) || die "VM $vmid is not running (no pid file)"
  [[ -d /proc/$pid ]] || die "VM $vmid: process $pid does not exist"
  tr '\0' ' ' <"/proc/$pid/cmdline" | grep -q -- "-id $vmid " || die "process $pid is not the QEMU process of VM $vmid"
  echo "$pid"
}

check_topology() {
  [[ -z "${PIN_TEST_MAP:-}" ]] || return 0
  [[ $(nproc --all) -eq $HOST_CPUS ]] || die "host has $(nproc --all) CPUs, the mapping expects $HOST_CPUS"
  for ((i = 0; i < HOST_CPUS / 2; i++)); do
    local sib
    sib=$(expand "$(cat /sys/devices/system/cpu/cpu$i/topology/thread_siblings_list)")
    [[ "$sib" == "$i $((i + HOST_CPUS / 2))" ]] || die "cpu$i siblings are '$sib', expected '$i $((i + HOST_CPUS / 2))'"
  done
}

# Prints "index tid" for every vCPU thread; fails unless vCPUs 0..13 are all present exactly once.
vcpu_threads() {
  local pid=$1 found=() task comm
  for task in /proc/"$pid"/task/*; do
    comm=$(cat "$task/comm" 2>/dev/null) || continue
    if [[ "$comm" =~ ^CPU\ ([0-9]+)/KVM$ ]]; then echo "${BASH_REMATCH[1]} ${task##*/}"; found+=("${BASH_REMATCH[1]}"); fi
  done | sort -n
}
check_vcpus() {
  local list count
  list=$(vcpu_threads "$1")
  count=$(echo "$list" | grep -c . || true)
  [[ $count -eq ${#MAP[@]} ]] || die "found $count vCPU threads, the mapping covers ${#MAP[@]}"
  for ((i = 0; i < ${#MAP[@]}; i++)); do echo "$list" | grep -q "^$i " || die "vCPU $i thread not found"; done
}
service_threads() {
  local pid=$1 task comm
  for task in /proc/"$pid"/task/*; do
    comm=$(cat "$task/comm" 2>/dev/null) || continue
    [[ "$comm" =~ ^CPU\ [0-9]+/KVM$ ]] || echo "${task##*/} $comm"
  done
}

# Exit 0 if every vCPU and service thread matches the plan; prints a table.
verify() {
  local pid=$1 ok=0 idx tid want have
  while read -r idx tid; do
    want=$(expand "${MAP[$idx]}"); have=$(expand "$(affinity "$tid")")
    printf 'vCPU %-2s tid %-8s host %-6s now %-12s %s\n' "$idx" "$tid" "${MAP[$idx]}" "$have" "$([[ "$want" == "$have" ]] && echo ok || echo MISMATCH)"
    [[ "$want" == "$have" ]] || ok=1
  done < <(vcpu_threads "$pid")
  want=$(expand "$SERVICE_CPUS")
  while read -r tid comm; do
    have=$(expand "$(affinity "$tid")")
    printf 'service %-16s tid %-8s now %-12s %s\n' "$comm" "$tid" "$have" "$([[ "$want" == "$have" ]] && echo ok || echo MISMATCH)"
    [[ "$want" == "$have" ]] || ok=1
  done < <(service_threads "$pid")
  return $ok
}

restore_from_state() {
  local pid=$1 saved_pid main_affinity tid comm list rc=0
  saved_pid=$(sed -n 's/^pid //p' "$STATE")
  if [[ "$saved_pid" != "$pid" ]]; then
    echo "VM $vmid was restarted (pid $saved_pid → $pid): the pinning is already gone, nothing to restore"
    mv "$STATE" "$STATE.stale-$(date +%Y%m%d-%H%M%S)"
    exit 0
  fi
  main_affinity=$(awk -F'\t' -v p="$pid" '$1 == p { print $3 }' "$STATE")
  # Threads saved earlier get their own original list back; threads created since then get the main thread's.
  for task in /proc/"$pid"/task/*; do
    tid=${task##*/}
    list=$(awk -F'\t' -v t="$tid" '$1 == t { print $3 }' "$STATE")
    taskset -pc "${list:-$main_affinity}" "$tid" >/dev/null || rc=1
  done
  for task in /proc/"$pid"/task/*; do
    tid=${task##*/}
    list=$(awk -F'\t' -v t="$tid" '$1 == t { print $3 }' "$STATE")
    [[ "$(expand "$(affinity "$tid")")" == "$(expand "${list:-$main_affinity}")" ]] || { echo "restore mismatch on tid $tid" >&2; rc=1; }
  done
  return $rc
}

pid=$(qemu_pid)
case "$cmd" in
  plan)
    check_topology && echo "host topology: ok (thread i and i+8 share core i)"
    check_vcpus "$pid" && echo "vCPU threads: ${#MAP[@]} found"
    echo "QEMU pid $pid — current affinities:"
    while read -r idx tid; do printf '  vCPU %-2s tid %-8s now %-10s → host %s\n' "$idx" "$tid" "$(affinity "$tid")" "${MAP[$idx]}"; done < <(vcpu_threads "$pid")
    while read -r tid comm; do printf '  service %-16s tid %-8s now %-10s → host %s\n' "$comm" "$tid" "$(affinity "$tid")" "$SERVICE_CPUS"; done < <(service_threads "$pid")
    if [[ -f "$STATE" ]]; then echo "note: saved state exists: $STATE (run restore before pinning again)"; fi
    ;;
  pin)
    check_topology
    check_vcpus "$pid"
    [[ ! -f "$STATE" ]] || die "saved state $STATE exists — run 'restore' first (it holds the true original affinities)"
    mkdir -p "$STATE_DIR"
    { echo "pid $pid"; echo "saved $(date -Is)"
      for task in /proc/"$pid"/task/*; do printf '%s\t%s\t%s\n' "${task##*/}" "$(cat "$task/comm")" "$(affinity "${task##*/}")"; done
    } >"$STATE"
    echo "saved original affinities of $(grep -c $'\t' "$STATE") threads to $STATE"
    trap 'echo "pinning failed — rolling back" >&2; restore_from_state "$pid" && mv "$STATE" "$STATE.rolled-back-$(date +%Y%m%d-%H%M%S)"; exit 1' ERR
    while read -r idx tid; do taskset -pc "${MAP[$idx]}" "$tid" >/dev/null; done < <(vcpu_threads "$pid")
    while read -r tid comm; do taskset -pc "$SERVICE_CPUS" "$tid" >/dev/null; done < <(service_threads "$pid")
    verify "$pid"
    trap - ERR
    echo "pinned: all ${#MAP[@]} vCPUs and service threads verified; undo with: $0 restore $vmid"
    ;;
  verify)
    verify "$pid" && echo "verify: ok" || { echo "verify: MISMATCH" >&2; exit 1; }
    ;;
  restore)
    [[ -f "$STATE" ]] || die "no saved state $STATE (nothing was pinned by this script)"
    restore_from_state "$pid"
    mv "$STATE" "$STATE.restored-$(date +%Y%m%d-%H%M%S)"
    echo "restored and verified the original affinities of every QEMU thread of VM $vmid"
    ;;
esac
