import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Lightweight file + console logger for backend runtime error detection.
 * Writes to: backend/logs/error.log, backend/logs/combined.log
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOGS_DIR = path.resolve(__dirname, "../../logs");
const ERROR_LOG = path.join(LOGS_DIR, "error.log");
const COMBINED_LOG = path.join(LOGS_DIR, "combined.log");

const MAX_LOG_SIZE = 5 * 1024 * 1024; // 5MB rotation threshold

try {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
} catch (e) {
    console.error("Failed to create logs directory:", e);
}

const COLORS = {
    reset: "\x1b[0m",
    gray: "\x1b[90m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    green: "\x1b[32m",
    cyan: "\x1b[36m",
};

const LEVEL_COLORS = {
    ERROR: COLORS.red,
    WARN: COLORS.yellow,
    INFO: COLORS.green,
    DEBUG: COLORS.cyan,
};

function rotateIfNeeded(filePath) {
    try {
        if (!fs.existsSync(filePath)) return;
        const { size } = fs.statSync(filePath);
        if (size >= MAX_LOG_SIZE) {
            const rotated = `${filePath}.${Date.now()}.old`;
            fs.renameSync(filePath, rotated);
        }
    } catch (e) {
        console.error("Log rotation failed:", e);
    }
}

function writeLine(filePath, line) {
    rotateIfNeeded(filePath);
    fs.appendFile(filePath, line + "\n", (err) => {
        if (err) console.error("Failed to write log:", err);
    });
}

function formatEntry(level, message, meta) {
    const entry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
    };
    return JSON.stringify(entry);
}

function log(level, message, meta = {}) {
    const line = formatEntry(level, message, meta);

    const color = LEVEL_COLORS[level] || COLORS.reset;
    console.log(
        `${COLORS.gray}[${new Date().toISOString()}]${COLORS.reset} ${color}${level}${COLORS.reset} ${message}`,
        Object.keys(meta).length ? meta : ""
    );

    writeLine(COMBINED_LOG, line);
    if (level === "ERROR" || level === "WARN") {
        writeLine(ERROR_LOG, line);
    }
}

const logger = {
    error: (message, meta) => log("ERROR", message, meta),
    warn: (message, meta) => log("WARN", message, meta),
    info: (message, meta) => log("INFO", message, meta),
    debug: (message, meta) => log("DEBUG", message, meta),

    /**
     * Read recent error log entries (parsed JSON lines).
     */
    readErrors: (limit = 100) => {
        try {
            if (!fs.existsSync(ERROR_LOG)) return [];
            const content = fs.readFileSync(ERROR_LOG, "utf-8");
            const lines = content.split("\n").filter(Boolean);
            const recent = lines.slice(-limit).reverse();
            return recent.map((line) => {
                try {
                    return JSON.parse(line);
                } catch {
                    return { raw: line };
                }
            });
        } catch (e) {
            console.error("Failed to read error log:", e);
            return [];
        }
    },

    /**
     * Clear the error log file.
     */
    clearErrors: () => {
        try {
            fs.writeFileSync(ERROR_LOG, "");
            return true;
        } catch (e) {
            console.error("Failed to clear error log:", e);
            return false;
        }
    },

    paths: { LOGS_DIR, ERROR_LOG, COMBINED_LOG },
};

export default logger;
