import express, { Application } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { testConnection } from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Routes
import authRoutes from './routes/auth';
import recipeRoutes from './routes/recipes';
import categoryRoutes from './routes/categories';
import favoriteRoutes from './routes/favorites';
import adminRoutes from './routes/admin';

const app: Application = express();

// Middleware
app.use(cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        // Test database connection
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.error('❌ Failed to connect to database. Exiting...');
            process.exit(1);
        }

        app.listen(env.PORT, () => {
            console.log('');
            console.log('🚀 ========================================');
            console.log(`🚀 Server running on http://localhost:${env.PORT}`);
            console.log('🚀 ========================================');
            console.log('');
            console.log('📍 API Endpoints:');
            console.log(`   POST   /api/auth/signup       - Register user`);
            console.log(`   POST   /api/auth/login        - Login user`);
            console.log(`   GET    /api/auth/me           - Get current user`);
            console.log(`   GET    /api/recipes           - List recipes`);
            console.log(`   GET    /api/recipes/:id       - Get recipe`);
            console.log(`   POST   /api/recipes           - Create recipe`);
            console.log(`   GET    /api/categories        - List categories`);
            console.log(`   GET    /api/favorites         - Get favorites`);
            console.log(`   POST   /api/favorites/:id     - Add favorite`);
            console.log(`   GET    /api/admin/...         - Admin endpoints`);
            console.log('');
            console.log(`🌍 Frontend URL: ${env.CORS_ORIGIN}`);
            console.log(`📊 Environment: ${env.NODE_ENV}`);
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

startServer();

export default app;
