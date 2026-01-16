import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const env = {
    // Server
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '5000', 10),

    // Database
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/stich_recipes',

    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'default-secret-change-me',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',

    // Bcrypt
    BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),

    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];

for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.warn(`⚠️  Warning: ${envVar} is not set in environment variables`);
    }
}

if (process.env.JWT_SECRET === 'default-secret-change-me') {
    console.warn('⚠️  Warning: Using default JWT_SECRET. Please set a secure secret in production!');
}
