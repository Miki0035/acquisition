import logger from "#config/logger.js";
import { jwtToken } from "#utils/jwt.js";

export const authenticateToken = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                error: "Authentication required",
                message: "Please log in to access this resource",
            });
        }

        const decoded = jwtToken.verify(token);
        req.user = decoded;
        next();
    } catch (error) {
        logger.error("Authentication error", error);
        return res.status(401).json({
            error: "Invalid token",
            message: "Please log in again",
        });
    }
};

export const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: "Authentication required",
            message: "Please log in to access this resource",
        });
    }

    if (req.user.role !== "admin") {
        return res.status(403).json({
            error: "Admin access required",
            message: "You don't have permission to perform this action",
        });
    }

    next();
};
