export type Mode = 'ip' | 'uri';
export interface LogRecord {
    ip: string;
    timestamp: Date;
    uri: string;
}
export interface CliOptions {
    mode: Mode;
    logFilePath: string;
}
export type HourlyBucket = Record<string, number>;
export type AggregationResult = Record<string, HourlyBucket>;
