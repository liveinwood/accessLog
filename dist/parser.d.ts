import { LogRecord } from './types';
export declare function parseLogLine(line: string): LogRecord | null;
export declare function streamLogFile(filePath: string, onRecord: (record: LogRecord) => void): Promise<void>;
