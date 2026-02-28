import { AggregationResult, LogRecord, Mode } from './types';
export interface Aggregator {
    addRecord(record: LogRecord): void;
    getResult(): AggregationResult;
}
export declare function createAggregator(mode: Mode, normalizeUri: (uri: string) => string): Aggregator;
