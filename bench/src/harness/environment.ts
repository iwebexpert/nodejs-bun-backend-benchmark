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
