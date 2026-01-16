import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService';
import { success, error } from '../utils/response';
import { validatePasswordStrength } from '../utils/password';

// Validation schemas
export const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

/**
 * POST /api/auth/signup
 * Register a new user
 */
export async function signup(req: Request, res: Response) {
    try {
        const { name, email, password } = req.body;

        // Validate password strength
        const passwordValidation = validatePasswordStrength(password);
        if (!passwordValidation.valid) {
            return error(res, 'Password does not meet requirements', 400, passwordValidation.errors);
        }

        const result = await authService.signup({ name, email, password });
        return success(res, result, 201);
    } catch (err: any) {
        return error(res, err.message, 400);
    }
}

/**
 * POST /api/auth/login
 * Login user
 */
export async function login(req: Request, res: Response) {
    try {
        const { email, password } = req.body;

        const result = await authService.login({ email, password });
        return success(res, result);
    } catch (err: any) {
        return error(res, err.message, 401);
    }
}

/**
 * GET /api/auth/me
 * Get current user (requires authentication)
 */
export async function getMe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Not authenticated', 401);
        }

        const user = await authService.getUserById(req.user.userId);

        if (!user) {
            return error(res, 'User not found', 404);
        }

        return success(res, user);
    } catch (err: any) {
        return error(res, err.message);
    }
}
