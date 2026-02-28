"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseLogLine = parseLogLine;
exports.streamLogFile = streamLogFile;
const fs = __importStar(require("fs"));
const readline = __importStar(require("readline"));
const MONTH_MAP = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};
// Apache Combined Log Format:
// 127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /path HTTP/1.0" 200 2326 "referer" "agent"
const LOG_PATTERN = /^(\S+) \S+ \S+ \[(\d{2}\/\w{3}\/\d{4}:\d{2}:\d{2}:\d{2} [+-]\d{4})\] "(\S+) (\S+) \S+" \d+ \S+/;
function parseLogLine(line) {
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
function parseTimestamp(str) {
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
    const utcMs = Date.UTC(year, month, day, hour, minute, second) - tzOffsetMs;
    return new Date(utcMs);
}
async function streamLogFile(filePath, onRecord) {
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
//# sourceMappingURL=parser.js.map