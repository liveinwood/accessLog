import { parseArgs } from './cli';
import { streamLogFile } from './parser';
import { normalizeUri } from './normalizer';
import { createAggregator } from './aggregator';
import { formatOutput } from './formatter';

async function main(): Promise<void> {
  try {
    const options = parseArgs(process.argv);
    const aggregator = createAggregator(options.mode, normalizeUri);
    await streamLogFile(options.logFilePath, (record) => aggregator.addRecord(record));
    const output = formatOutput(aggregator.getResult());
    process.stdout.write(output + '\n');
  } catch (err) {
    process.stderr.write(`Error: ${(err as Error).message}\n`);
    process.exit(1);
  }
}

main();
