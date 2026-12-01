import hdr from 'hdr-histogram-js';
import type { Histogram } from 'hdr-histogram-js';

export type { Histogram };

/** Latencies are recorded in integer microseconds, 3 significant digits, up to 10 minutes. */
export function createHistogram(significantDigits: 2 | 3 = 3): Histogram {
  return hdr.build({
    bitBucketSize: 'packed',
    autoResize: true,
    lowestDiscernibleValue: 1,
    highestTrackableValue: 600_000_000,
    numberOfSignificantValueDigits: significantDigits,
    useWebAssembly: false,
  });
}

export function encodeHistogram(histogram: Histogram): string {
  return hdr.encodeIntoCompressedBase64(histogram);
}

export function decodeHistogram(encoded: string): Histogram {
  return hdr.decodeFromCompressedBase64(encoded, 'packed', false);
}

export function mergeEncoded(encoded: readonly string[], significantDigits: 2 | 3 = 3): Histogram {
  const merged = createHistogram(significantDigits);
  for (const item of encoded) merged.add(decodeHistogram(item));
  return merged;
}

export interface LatencySummaryMs {
  count: number;
  mean: number;
  stdev: number;
  min: number;
  p50: number;
  p90: number;
  p95: number;
  p99: number;
  p999: number;
  max: number;
}

const round3 = (value: number): number => Math.round(value * 1_000) / 1_000;

/** Converts a microsecond histogram into a millisecond summary. */
export function summarize(histogram: Histogram): LatencySummaryMs {
  const ms = (us: number): number => round3(us / 1_000);
  const count = histogram.totalCount;
  if (count === 0) return { count, mean: 0, stdev: 0, min: 0, p50: 0, p90: 0, p95: 0, p99: 0, p999: 0, max: 0 };
  return {
    count,
    mean: ms(histogram.mean),
    stdev: ms(histogram.stdDeviation),
    min: ms(histogram.minNonZeroValue),
    p50: ms(histogram.getValueAtPercentile(50)),
    p90: ms(histogram.getValueAtPercentile(90)),
    p95: ms(histogram.getValueAtPercentile(95)),
    p99: ms(histogram.getValueAtPercentile(99)),
    p999: ms(histogram.getValueAtPercentile(99.9)),
    max: ms(histogram.maxValue),
  };
}
