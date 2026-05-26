// Simple in-memory rate limiter for login endpoints (no extra dependencies)
const attempts = new Map();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5; // max attempts per window

// Clean up old entries every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, data] of attempts) {
        if (now - data.firstAttempt > WINDOW_MS) {
            attempts.delete(key);
        }
    }
}, 10 * 60 * 1000);

const loginRateLimiter = (request, response, next) => {
    const ip = request.ip || request.connection.remoteAddress || "unknown";
    const key = `${ip}`;
    const now = Date.now();

    const record = attempts.get(key);

    if (!record) {
        attempts.set(key, { count: 1, firstAttempt: now });
        return next();
    }

    // Reset window if expired
    if (now - record.firstAttempt > WINDOW_MS) {
        attempts.set(key, { count: 1, firstAttempt: now });
        return next();
    }

    if (record.count >= MAX_ATTEMPTS) {
        const remainingMs = WINDOW_MS - (now - record.firstAttempt);
        const remainingMin = Math.ceil(remainingMs / 60000);
        return response.status(429).json({
            success: false,
            message: `Too many login attempts. Please try again in ${remainingMin} minute(s).`,
        });
    }

    record.count++;
    next();
};

// Reset attempts on successful login (call after successful auth)
export const resetAttempts = (request) => {
    const ip = request.ip || request.connection.remoteAddress || "unknown";
    attempts.delete(`${ip}`);
};

export default loginRateLimiter;
