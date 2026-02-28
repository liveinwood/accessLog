import { AggregationResult, LogRecord, Mode } from './types';

function toHourLabel(date: Date): string {
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:00`;
}

function addOneHour(date: Date): Date {
  return new Date(date.getTime() + 60 * 60 * 1000);
}

function hourFloor(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      date.getUTCHours()
    )
  );
}

export interface Aggregator {
  addRecord(record: LogRecord): void;
  getResult(): AggregationResult;
}

export function createAggregator(
  mode: Mode,
  normalizeUri: (uri: string) => string
): Aggregator {
  const counts = new Map<string, Map<string, number>>();
  let minHour: Date | null = null;
  let maxHour: Date | null = null;

  return {
    addRecord(record: LogRecord): void {
      const hour = hourFloor(record.timestamp);
      if (!minHour || hour.getTime() < minHour.getTime()) minHour = hour;
      if (!maxHour || hour.getTime() > maxHour.getTime()) maxHour = hour;

      const label = toHourLabel(hour);
      const key = mode === 'ip' ? record.ip : normalizeUri(record.uri);

      if (!counts.has(label)) {
        counts.set(label, new Map());
      }
      const bucket = counts.get(label)!;
      bucket.set(key, (bucket.get(key) ?? 0) + 1);
    },

    getResult(): AggregationResult {
      if (!minHour || !maxHour) {
        return {};
      }

      const result: AggregationResult = {};
      let current = minHour;

      while (current.getTime() <= maxHour.getTime()) {
        const label = toHourLabel(current);
        const bucket = counts.get(label);
        result[label] = bucket ? Object.fromEntries(bucket) : {};
        current = addOneHour(current);
      }

      return result;
    },
  };
}
