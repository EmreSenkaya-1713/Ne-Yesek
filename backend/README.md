# Food Recipe App - Backend

Backend API for the Food Recipe App built with Node.js, Express, TypeScript, and PostgreSQL.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- PostgreSQL 12+ installed and running
- Database setup complete (see `../database/README.md`)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env and set your configuration
# - DATABASE_URL: Your PostgreSQL connection string
# - JWT_SECRET: A secure random string
```

### Running the Server

```bash
# Development mode (with hot reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts              # Server entry point
│   ├── config/
│   │   ├── env.ts            # Environment variables
│   │   └── database.ts       # Database connection
│   ├── controllers/          # Request handlers
│   ├── services/             # Business logic
│   ├── routes/               # API routes
│   ├── middleware/           # Express middleware
│   ├── models/               # TypeScript types
│   └── utils/                # Helper functions
├── package.json
├── tsconfig.json
└── .env
```

## 🔑 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Required |

### Recipes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/recipes` | List all approved recipes | Public |
| GET | `/api/recipes/:id` | Get single recipe | Public |
| GET | `/api/recipes/search?q=term` | Search recipes | Public |
| POST | `/api/recipes` | Create new recipe | Required |
| PATCH | `/api/recipes/:id` | Update recipe | Owner/Admin |
| DELETE | `/api/recipes/:id` | Delete recipe | Owner/Admin |

### Categories

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/categories` | List all categories | Public |
| GET | `/api/categories/:id/recipes` | Get recipes by category | Public |

### Favorites

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/favorites` | Get user's favorites | Required |
| POST | `/api/favorites/:recipeId` | Add to favorites | Required |
| DELETE | `/api/favorites/:recipeId` | Remove from favorites | Required |

### Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/recipes/pending` | Get pending recipes | Admin |
| PATCH | `/api/admin/recipes/:id/approve` | Approve recipe | Admin |
| PATCH | `/api/admin/recipes/:id/reject` | Reject recipe | Admin |

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Login Flow

1. POST to `/api/auth/login` with email and password
2. Receive JWT token in response
3. Include token in subsequent requests:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

### Example

```javascript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'user@example.com', password: 'password' })
});
const { token } = await response.json();

// Use token for authenticated requests
const recipes = await fetch('http://localhost:5000/api/recipes', {
  headers: { Authorization: `Bearer ${token}` }
});
```

## 🛡️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `1d` |
| `BCRYPT_ROUNDS` | Bcrypt salt rounds | `10` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

## 📊 Database

The backend connects to PostgreSQL. Make sure to:

1. Set up the database using `../database/setup.ps1`
2. Update `DATABASE_URL` in `.env`
3. Run migrations if needed

## 🧪 Testing

Use tools like Postman, Insomnia, or curl to test the API:

```bash
# Health check
curl http://localhost:5000/health

# Get all recipes
curl http://localhost:5000/api/recipes

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@stich.com","password":"User123!"}'
```

## 🐛 Troubleshooting

**Database connection errors:**
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists and migrations are run

**CORS errors:**
- Update `CORS_ORIGIN` in `.env` to match your frontend URL

**JWT errors:**
- Ensure `JWT_SECRET` is set in `.env`
- Check token format in Authorization header

## 📝 License

MIT
