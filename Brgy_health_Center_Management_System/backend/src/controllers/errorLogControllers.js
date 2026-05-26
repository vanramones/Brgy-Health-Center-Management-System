import logger from "../utils/logger.js";
const errorLogControllers = {
    health: (_req, res) => {
        res.status(200).json({
            success: true,
            status: "ok",
            uptimeSec: Math.floor(process.uptime()),
            memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
            nodeVersion: process.version,
            timestamp: new Date().toISOString(),
        });
    },

    getErrors: (req, res) => {
        const limit = Math.min(parseInt(req.query.limit, 10) || 100, 1000);
        const errors = logger.readErrors(limit);
        res.status(200).json({
            success: true,
            count: errors.length,
            limit,
            errors,
        });
    },

    clearErrors: (_req, res) => {
        const ok = logger.clearErrors();
        res.status(ok ? 200 : 500).json({
            success: ok,
            message: ok ? "Error log cleared" : "Failed to clear error log",
        });
    },
};

export default errorLogControllers;
