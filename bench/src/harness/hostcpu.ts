import { readFileSync } from 'node:fs';

/**
 * Host (or VM guest) CPU accounting from /proc/stat — Linux only.
 *
 * In a virtual machine the `steal` column is time a vCPU was runnable but the hypervisor ran something
 * else (another VM, host work). It is the direct measure of interference from outside the guest, so
 * every load run records it for the server vCPUs, the load-generator vCPUs and all vCPUs.
 */

/** user, nice, system, idle, iowait, irq, softirq, steal (jiffies) per "cpu" / "cpuN" line. */
export type CpuTimes = Record<string, number[]>;

export function readCpuTimes(): CpuTimes | null {
  if (process.platform !== 'linux') return null;
  try {
    const times: CpuTimes = {};
    for (const line of readFileSync('/proc/stat', 'utf8').split('\n')) {
      if (!line.startsWith('cpu')) continue;
      const [name, ...fields] = line.trim().split(/\s+/);
      times[name as string] = fields.slice(0, 8).map(Number);
    }
    return times;
  } catch {
    return null;
  }
}

/** "2-3,6,8-9" → [2, 3, 6, 8, 9] */
export function parseCpuList(list: string | undefined): number[] {
  if (list === undefined || list.trim() === '') return [];
  return list.split(',').flatMap((part) => {
    const [from, to] = part.split('-').map(Number) as [number, number | undefined];
    if (to === undefined) return [from];
    return Array.from({ length: to - from + 1 }, (_, index) => from + index);
  });
}

interface Usage {
  busyPercent: number;
  stealPercent: number;
  iowaitPercent: number;
}

function usage(start: CpuTimes, end: CpuTimes, cpus: string[]): Usage | null {
  let total = 0;
  let idle = 0;
  let steal = 0;
  let iowait = 0;
  for (const cpu of cpus) {
    const a = start[cpu];
    const b = end[cpu];
    if (a === undefined || b === undefined) continue;
    const delta = b.map((value, index) => value - (a[index] ?? 0));
    total += delta.reduce((sum, value) => sum + value, 0);
    idle += delta[3] ?? 0;
    iowait += delta[4] ?? 0;
    steal += delta[7] ?? 0;
  }
  if (total <= 0) return null;
  const round = (value: number): number => Math.round(value * 100) / 100;
  return {
    busyPercent: round(((total - idle - iowait - steal) / total) * 100),
    stealPercent: round((steal / total) * 100),
    iowaitPercent: round((iowait / total) * 100),
  };
}

/** Busy / steal / iowait shares for the server vCPUs, the generator vCPUs, all other vCPUs and the whole guest. */
export function summarizeHostCpu(
  start: CpuTimes | null,
  end: CpuTimes | null,
  serverCpus: string | undefined,
  loadgenCpus: string | undefined,
): Record<string, Usage | null> | null {
  if (start === null || end === null) return null;
  const all = Object.keys(end).filter((name) => /^cpu\d+$/.test(name));
  const server = parseCpuList(serverCpus).map((cpu) => `cpu${cpu}`);
  const loadgen = parseCpuList(loadgenCpus).map((cpu) => `cpu${cpu}`);
  const pinned = new Set([...server, ...loadgen]);
  return {
    server: server.length > 0 ? usage(start, end, server) : null,
    loadgen: loadgen.length > 0 ? usage(start, end, loadgen) : null,
    other: pinned.size > 0 ? usage(start, end, all.filter((cpu) => !pinned.has(cpu))) : null,
    all: usage(start, end, all),
  };
}
