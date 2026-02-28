"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatOutput = formatOutput;
function formatOutput(result) {
    const output = {};
    for (const [hourLabel, bucket] of Object.entries(result)) {
        const entries = Object.entries(bucket).sort((a, b) => b[1] - a[1]);
        output[hourLabel] = entries.map(([key, count]) => ({ [key]: count }));
    }
    return JSON.stringify(output, null, 2);
}
//# sourceMappingURL=formatter.js.map