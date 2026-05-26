import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bhcms_s3cur3_k3y_2024!@#xZ9pLmN";

// Verify any valid token (user or admin)
export const verifyToken = (request, response, next) => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return response.status(401).json({ success: false, message: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        request.user = decoded;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return response.status(401).json({ success: false, message: "Session expired. Please log in again." });
        }
        return response.status(401).json({ success: false, message: "Invalid token. Access denied." });
    }
};

// Verify admin-only token
export const verifyAdmin = (request, response, next) => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return response.status(401).json({ success: false, message: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== "admin") {
            return response.status(403).json({ success: false, message: "Access denied. Admin privileges required." });
        }
        request.user = decoded;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return response.status(401).json({ success: false, message: "Session expired. Please log in again." });
        }
        return response.status(401).json({ success: false, message: "Invalid token. Access denied." });
    }
};

// Generate JWT token
export const generateToken = (payload) => {
    const expiresIn = process.env.JWT_EXPIRES_IN || "8h";
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
};
