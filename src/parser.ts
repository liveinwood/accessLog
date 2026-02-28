import * as fs from 'fs';
import * as readline from 'readline';
import { LogRecord } from './types';

const MONTH_MAP: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

// Apache Combined Log Format:
// 127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /path HTTP/1.0" 200 2326 "referer" "agent"
const LOG_PATTERN =
  /^(\S+) \S+ \S+ \[(\d{2}\/\w{3}\/\d{4}:\d{2}:\d{2}:\d{2} [+-]\d{4})\] "(\S+) (\S+) \S+" \d+ \S+/;

export function parseLogLine(line: string): LogRecord | null {
  const match = LOG_PATTERN.exec(line);
  if (!match) {
    return null;
  }

  const ip = match[1];
  const timestampStr = match[2];
  const uri = match[4];

  const timestamp = parseTimestamp(timestampStr);
  if (!timestamp) {
    return null;
  }

  return { ip, timestamp, uri };
}

function parseTimestamp(str: string): Date | null {
  // Format: "10/Oct/2000:13:55:36 -0700"
  const m = /^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-])(\d{2})(\d{2})$/.exec(str);
  if (!m) {
    return null;
  }

  const day = parseInt(m[1], 10);
  const month = MONTH_MAP[m[2]];
  const year = parseInt(m[3], 10);
  const hour = parseInt(m[4], 10);
  const minute = parseInt(m[5], 10);
  const second = parseInt(m[6], 10);
  const tzSign = m[7] === '+' ? 1 : -1;
  const tzHour = parseInt(m[8], 10);
  const tzMinute = parseInt(m[9], 10);

  if (month === undefined) {
    return null;
  }

  // Convert to UTC milliseconds
  const tzOffsetMs = tzSign * (tzHour * 60 + tzMinute) * 60 * 1000;
  const utcMs =
    Date.UTC(year, month, day, hour, minute, second) - tzOffsetMs;

  return new Date(utcMs);
}

export async function streamLogFile(
  filePath: string,
  onRecord: (record: LogRecord) => void
): Promise<void> {
  const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    const trimmed = line.trim();
    if (trimmed === '') {
      continue;
    }
    const record = parseLogLine(trimmed);
    if (!record) {
      console.warn(`Warning: could not parse line: ${trimmed}`);
      continue;
    }
    onRecord(record);
  }
}
