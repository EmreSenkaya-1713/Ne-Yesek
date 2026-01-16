import { Response } from 'express';

/**
 * Standard API success response
 */
export function success<T>(res: Response, data: T, statusCode: number = 200) {
    return res.status(statusCode).json({
        success: true,
        data,
    });
}

/**
 * Standard API error response
 */
export function error(
    res: Response,
    message: string,
    statusCode: number = 500,
    errors?: any[]
) {
    return res.status(statusCode).json({
        success: false,
        error: {
            message,
            ...(errors && { errors }),
        },
    });
}

/**
 * Validation error response
 */
export function validationError(res: Response, errors: any[]) {
    return error(res, 'Validation failed', 400, errors);
}

/**
 * Unauthorized error response
 */
export function unauthorized(res: Response, message: string = 'Unauthorized') {
    return error(res, message, 401);
}

/**
 * Forbidden error response
 */
export function forbidden(res: Response, message: string = 'Forbidden') {
    return error(res, message, 403);
}

/**
 * Not found error response
 */
export function notFound(res: Response, message: string = 'Resource not found') {
    return error(res, message, 404);
}
