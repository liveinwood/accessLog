import { AggregationResult } from './types';

export function formatOutput(result: AggregationResult): string {
  const output: Record<string, Array<Record<string, number>>> = {};

  for (const [hourLabel, bucket] of Object.entries(result)) {
    const entries = Object.entries(bucket).sort((a, b) => b[1] - a[1]);
    output[hourLabel] = entries.map(([key, count]) => ({ [key]: count }));
  }

  return JSON.stringify(output, null, 2);
}
