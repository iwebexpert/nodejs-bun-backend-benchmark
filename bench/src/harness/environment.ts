import { arch, cpus, release, totalmem, type as osType } from 'node:os';
import { LOADGEN_IMAGE, RUNTIMES, serverImage, type Plan } from './config.ts';
import { tryRun } from './proc.ts';

/** Captures everything needed to reproduce or question a run. */
export async function captureEnvironment(plan: Plan): Promise<Record<string, unknown>> {
  const sysctl = async (key: string) => tryRun('sysctl', ['-n', key]);
  const backends = [...new Set(plan.targets.map((target) => target.backend))];
  const dockerTargets = plan.targets.filter((target) => target.env === 'docker');
  const images: Record<string, unknown> = {};
  for (const target of dockerTargets) {
    const image = serverImage(target.backend, target.runtime);
    images[image] = {
      id: await tryRun('docker', ['image', 'inspect', '-f', '{{.Id}}', image]),
      sizeBytes: Number(await tryRun('docker', ['image', 'inspect', '-f', '{{.Size}}', image])),
      base: RUNTIMES[target.runtime].dockerImage,
      baseDigest: await tryRun('docker', ['image', 'inspect', '-f', '{{index .RepoDigests 0}}', RUNTIMES[target.runtime].dockerImage]),
    };
  }
  const dockerInfo = dockerTargets.length === 0 ? null : await tryRun('docker', ['info', '--format', '{{json .}}']);
  const parsedDocker = dockerInfo === null ? null : (JSON.parse(dockerInfo) as Record<string, unknown>);

  return {
    capturedAt: new Date().toISOString(),
    host: {
      os: `${osType()} ${release()}`,
      macos: await tryRun('sw_vers', ['-productVersion']),
      arch: arch(),
      cpuModel: cpus()[0]?.model,
      logicalCpus: cpus().length,
      performanceCores: Number(await sysctl('hw.perflevel0.physicalcpu')) || null,
      efficiencyCores: Number(await sysctl('hw.perflevel1.physicalcpu')) || null,
      memoryBytes: totalmem(),
      powerSource: (await tryRun('pmset', ['-g', 'ps']))?.split('\n')[0] ?? null,
      lowPowerMode: (await tryRun('pmset', ['-g']))?.match(/lowpowermode\s+(\d)/)?.[1] ?? null,
      /** Linux only; deliberately no hostname, addresses, MAC or machine/VM UUIDs. */
      linux:
        process.platform !== 'linux'
          ? null
          : {
              distro: await tryRun('sh', ['-c', '. /etc/os-release && echo "$PRETTY_NAME"']),
              virtualization: await tryRun('systemd-detect-virt', []),
              threadsPerCore: Number((await tryRun('sh', ['-c', "lscpu | sed -n 's/^Thread(s) per core: *//p'"])) ?? '') || null,
              cpuFlags: ((await tryRun('sh', ['-c', 'grep -m1 ^flags /proc/cpuinfo'])) ?? '')
                .split(/\s+/)
                .filter((flag) => ['avx2', 'avx512f', 'avx512bw', 'sha_ni', 'aes', 'hypervisor'].includes(flag)),
              scalingGovernor: await tryRun('cat', ['/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor']),
              transparentHugePages: await tryRun('cat', ['/sys/kernel/mm/transparent_hugepage/enabled']),
              clocksource: await tryRun('cat', ['/sys/devices/system/clocksource/clocksource0/current_clocksource']),
              /** CPU vulnerability mitigations of the (guest) kernel — they change syscall cost and therefore HTTP throughput. */
              mitigations: Object.fromEntries(
                ((await tryRun('sh', ['-c', 'grep -H . /sys/devices/system/cpu/vulnerabilities/* 2>/dev/null'])) ?? '')
                  .split('\n')
                  .filter((line) => line.includes(':') && !/:Not affected$/.test(line))
                  .map((line) => {
                    // "<dir>/vulnerabilities/<name>:<status>" — the status itself may contain ':' and '/'
                    const rest = line.slice(line.indexOf('/vulnerabilities/') + '/vulnerabilities/'.length);
                    return [rest.slice(0, rest.indexOf(':')), rest.slice(rest.indexOf(':') + 1)];
                  }),
              ),
            },
    },
    native: {
      node: await tryRun('node', ['--version']),
      bun: await tryRun('bun', ['--revision']),
    },
    docker:
      parsedDocker === null
        ? null
        : {
            serverVersion: parsedDocker['ServerVersion'],
            operatingSystem: parsedDocker['OperatingSystem'],
            kernel: parsedDocker['KernelVersion'],
            vmCpus: parsedDocker['NCPU'],
            vmMemoryBytes: parsedDocker['MemTotal'],
            cgroupVersion: parsedDocker['CgroupVersion'],
            loadgenImage: await tryRun('docker', ['image', 'inspect', '-f', '{{.Id}}', LOADGEN_IMAGE]),
            images,
            /**
             * Number of unrelated containers running during the benchmark (background noise in the Docker VM).
             * Only the count is recorded: names and images of other projects' containers must not end up in
             * published results.
             */
            otherRunningContainerCount: ((await tryRun('docker', ['ps', '--format', '{{.Names}}'])) ?? '')
              .split('\n')
              .filter((line) => line !== '' && !line.startsWith('nbb-')).length,
          },
    git: {
      commit: await tryRun('git', ['rev-parse', 'HEAD']),
      dirty: ((await tryRun('git', ['status', '--porcelain'])) ?? '') !== '',
    },
    backends,
    plan,
  };
}
