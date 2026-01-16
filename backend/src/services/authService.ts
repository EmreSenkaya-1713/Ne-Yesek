import { query } from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { DbUser, UserDTO, mapUserToDTO } from '../models/types';

export interface SignupData {
    name: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: UserDTO;
    token: string;
}

/**
 * Register a new user
 */
export async function signup(data: SignupData): Promise<AuthResponse> {
    const { name, email, password } = data;

    // Check if user already exists
    const existingUser = await query<DbUser>(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const result = await query<DbUser>(
        `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, 'user')
     RETURNING *`,
        [name, email, hashedPassword]
    );

    const user = result.rows[0];
    const userDTO = mapUserToDTO(user);

    // Generate JWT token
    const token = generateToken({
        userId: user.user_id,
        email: user.email,
        role: user.role,
    });

    return { user: userDTO, token };
}

/**
 * Login user
 */
export async function login(data: LoginData): Promise<AuthResponse> {
    const { email, password } = data;

    // Find user by email
    const result = await query<DbUser>(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );

    if (result.rows.length === 0) {
        throw new Error('Invalid email or password');
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await comparePassword(password, user.password);

    if (!isValidPassword) {
        throw new Error('Invalid email or password');
    }

    const userDTO = mapUserToDTO(user);

    // Generate JWT token
    const token = generateToken({
        userId: user.user_id,
        email: user.email,
        role: user.role,
    });

    return { user: userDTO, token };
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<UserDTO | null> {
    const result = await query<DbUser>(
        'SELECT * FROM users WHERE user_id = $1',
        [userId]
    );

    if (result.rows.length === 0) {
        return null;
    }

    return mapUserToDTO(result.rows[0]);
}
