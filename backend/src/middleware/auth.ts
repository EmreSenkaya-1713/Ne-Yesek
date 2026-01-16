import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader, JWTPayload } from '../utils/jwt';
import { unauthorized } from '../utils/response';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload;
        }
    }
}

/**
 * Authentication middleware
 * Verifies JWT token and attaches user info to request
 */
export function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authHeader = req.headers.authorization;
        const token = extractTokenFromHeader(authHeader);

        if (!token) {
            return unauthorized(res, 'No authentication token provided');
        }

        const payload = verifyToken(token);
        req.user = payload;

        next();
    } catch (error) {
        return unauthorized(res, 'Invalid or expired token');
    }
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't fail if missing
 */
export function optionalAuthenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authHeader = req.headers.authorization;
        const token = extractTokenFromHeader(authHeader);

        if (token) {
            const payload = verifyToken(token);
            req.user = payload;
        }
    } catch (error) {
        // Silently ignore invalid tokens for optional auth
    }

    next();
}

/**
 * Admin-only middleware
 * Requires authentication and admin role
 */
export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (!req.user) {
        return unauthorized(res, 'Authentication required');
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            error: { message: 'Admin access required' },
        });
    }

    next();
}
