import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';

/**
 * Global error handler middleware
 */
export function errorHandler(
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) {
    console.error('❌ Error:', err);

    // Default error response
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    return error(res, message, statusCode);
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(
    req: Request,
    res: Response
) {
    return res.status(404).json({
        success: false,
        error: {
            message: `Route ${req.method} ${req.path} not found`,
        },
    });
}
