import logger from "../utils/logger.js";

/**
 * Logs every incoming HTTP request along with response status + duration.
 * Slow requests (> 1000ms) and 4xx/5xx responses are logged as WARN/ERROR.
 */
const requestLogger = (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - start;
        const meta = {
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            durationMs: duration,
            ip: req.ip,
        };

        if (res.statusCode >= 500) {
            logger.error("Request failed", meta);
        } else if (res.statusCode >= 400) {
            logger.warn("Request error response", meta);
        } else if (duration > 1000) {
            logger.warn("Slow request", meta);
        } else {
            logger.info("Request", meta);
        }
    });

    next();
};

export default requestLogger;
