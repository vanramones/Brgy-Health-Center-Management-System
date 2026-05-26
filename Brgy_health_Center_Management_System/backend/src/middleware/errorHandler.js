import logger from "../utils/logger.js";

/**
 * Wraps async route handlers so thrown errors are forwarded to Express
 * error-handling middleware (no need for try/catch in every controller).
 *
 *   router.get("/x", asyncHandler(async (req, res) => { ... }));
 */
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * 404 handler — must be registered after all routes.
 */
export const notFoundHandler = (req, res, _next) => {
    logger.warn("Route not found", {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
    });
    res.status(404).json({ success: false, message: "Route not found" });
};

/**
 * Global error handler — must be registered last.
 * Detects common error types (Multer, JSON syntax, MySQL, Validation, JWT).
 */
export const globalErrorHandler = (error, req, res, _next) => {
    const isJsonSyntaxError = error instanceof SyntaxError && "body" in error;
    const isMulterError = error.name === "MulterError";
    const isMysqlError = typeof error.code === "string" && error.code.startsWith("ER_");
    const isJwtError = error.name === "JsonWebTokenError" || error.name === "TokenExpiredError";

    let statusCode = error.statusCode || error.status || 500;
    let type = "ServerError";

    if (isJsonSyntaxError) {
        statusCode = 400;
        type = "JsonSyntaxError";
    } else if (isMulterError) {
        statusCode = 400;
        type = "MulterError";
    } else if (isMysqlError) {
        statusCode = error.statusCode || 500;
        type = `MySQLError(${error.code})`;
    } else if (isJwtError) {
        statusCode = 401;
        type = error.name;
    } else if (error.name === "ValidationError") {
        statusCode = 400;
        type = "ValidationError";
    }

    logger.error(error.message || "Unknown error", {
        type,
        statusCode,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        body: req.body,
        params: req.params,
        query: req.query,
        stack: error.stack,
        sqlCode: error.code,
        sqlMessage: error.sqlMessage,
    });

    res.status(statusCode).json({
        success: false,
        type,
        message: error.message || "Internal Server Error",
    });
};

export default { asyncHandler, notFoundHandler, globalErrorHandler };
