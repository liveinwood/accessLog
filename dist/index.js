"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cli_1 = require("./cli");
const parser_1 = require("./parser");
const normalizer_1 = require("./normalizer");
const aggregator_1 = require("./aggregator");
const formatter_1 = require("./formatter");
async function main() {
    try {
        const options = (0, cli_1.parseArgs)(process.argv);
        const aggregator = (0, aggregator_1.createAggregator)(options.mode, normalizer_1.normalizeUri);
        await (0, parser_1.streamLogFile)(options.logFilePath, (record) => aggregator.addRecord(record));
        const output = (0, formatter_1.formatOutput)(aggregator.getResult());
        process.stdout.write(output + '\n');
    }
    catch (err) {
        process.stderr.write(`Error: ${err.message}\n`);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map