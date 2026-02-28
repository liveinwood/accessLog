import { CliOptions, Mode } from './types';

export function parseArgs(argv: string[]): CliOptions {
  const args = argv.slice(2);

  let mode: Mode | undefined;
  let logFilePath: string | undefined;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--mode') {
      const value = args[i + 1];
      if (value !== 'ip' && value !== 'uri') {
        throw new Error(
          `Invalid --mode value: "${value}". Must be "ip" or "uri".`
        );
      }
      mode = value;
      i++;
    } else if (!args[i].startsWith('-')) {
      logFilePath = args[i];
    }
  }

  if (!mode) {
    throw new Error('--mode <ip|uri> is required.');
  }
  if (!logFilePath) {
    throw new Error('Log file path is required as a positional argument.');
  }

  return { mode, logFilePath };
}
