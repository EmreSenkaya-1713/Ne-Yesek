# Food Recipe App - Database Documentation

## Overview

This database schema provides a complete foundation for a recipe management application with user authentication, recipe approval workflow, and favorites system.

## Technology Stack

- **Database**: PostgreSQL 12+
- **Key Features**: 
  - UUID primary keys
  - JSONB for structured data (ingredients, steps)
  - Full-text search with GIN indexes
  - Automated timestamp updates via triggers
  - Cascading deletes for data integrity

## Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ RECIPES : creates
    USERS ||--o{ FAVORITES : has
    RECIPES ||--o{ FAVORITES : "favorited by"
    CATEGORIES ||--o{ RECIPES : categorizes
    
    USERS {
        uuid user_id PK
        varchar name
        varchar email UK
        varchar password
        enum role
        timestamp created_at
        timestamp updated_at
    }
    
    RECIPES {
        uuid recipe_id PK
        varchar title
        text description
        uuid author_id FK
        uuid category_id FK
        jsonb ingredients
        jsonb steps
        varchar image
        enum status
        integer prep_time
        integer likes
        timestamp created_at
        timestamp updated_at
    }
    
    CATEGORIES {
        uuid category_id PK
        varchar name UK
        text description
        varchar icon
        timestamp created_at
    }
    
    FAVORITES {
        uuid favorite_id PK
        uuid user_id FK
        uuid recipe_id FK
        timestamp created_at
    }
```

## Table Details

### Users Table

Stores user account information with authentication and authorization.

**Columns:**
- `user_id` (UUID, PK): Unique identifier
- `name` (VARCHAR): User's display name
- `email` (VARCHAR, UNIQUE): Email address (login credential)
- `password` (VARCHAR): Bcrypt hashed password
- `role` (ENUM): 'admin' or 'user'
- `created_at`, `updated_at` (TIMESTAMP): Audit timestamps

**Relationships:**
- 1:N with Recipes (as author)
- 1:N with Favorites

### Recipes Table

Main recipe storage with ingredients, preparation steps, and approval workflow.

**Columns:**
- `recipe_id` (UUID, PK): Unique identifier
- `title` (VARCHAR): Recipe title
- `description` (TEXT): Recipe description
- `author_id` (UUID, FK → Users): Recipe creator
- `category_id` (UUID, FK → Categories): Recipe category
- `ingredients` (JSONB): Array of `{name: string, amount: string}`
- `steps` (JSONB): Array of `{order: number, description: string}`
- `image` (VARCHAR): Image URL or path
- `status` (ENUM): 'pending', 'approved', or 'rejected'
- `prep_time` (INTEGER): Preparation time in minutes
- `likes` (INTEGER): Like count
- `created_at`, `updated_at` (TIMESTAMP): Audit timestamps

**Relationships:**
- N:1 with Users (author)
- N:1 with Categories
- 1:N with Favorites

### Categories Table

Recipe categories for organization and filtering.

**Columns:**
- `category_id` (UUID, PK): Unique identifier
- `name` (VARCHAR, UNIQUE): Category name
- `description` (TEXT): Category description
- `icon` (VARCHAR): Icon identifier for UI
- `created_at` (TIMESTAMP): Creation timestamp

**Relationships:**
- 1:N with Recipes

### Favorites Table

Junction table for N:M relationship between Users and Recipes.

**Columns:**
- `favorite_id` (UUID, PK): Unique identifier
- `user_id` (UUID, FK → Users): User who favorited
- `recipe_id` (UUID, FK → Recipes): Favorited recipe
- `created_at` (TIMESTAMP): When favorited

**Constraints:**
- UNIQUE(user_id, recipe_id): Prevents duplicate favorites

**Relationships:**
- N:1 with Users
- N:1 with Recipes

## Setup Instructions

### Prerequisites

- PostgreSQL 12 or higher installed
- Command-line access (psql or GUI tool like pgAdmin)

### Installation Steps

#### Option 1: Using psql (Command Line)

1. **Create database:**
   ```bash
   psql -U postgres
   CREATE DATABASE stich_recipes;
   \q
   ```

2. **Run schema:**
   ```bash
   psql -U postgres -d stich_recipes -f database/schema.sql
   ```

3. **Apply functions/triggers:**
   ```bash
   psql -U postgres -d stich_recipes -f database/functions/update_timestamp.sql
   psql -U postgres -d stich_recipes -f database/functions/search_recipes.sql
   ```

4. **Load seed data (optional):**
   ```bash
   psql -U postgres -d stich_recipes -f database/migrations/002_seed_data.sql
   ```

#### Option 2: Using PowerShell Script (Windows)

```powershell
.\database\setup.ps1 -DatabaseName "stich_recipes" -Username "postgres"
```

#### Option 3: Using Shell Script (Linux/Mac)

```bash
chmod +x database/setup.sh
./database/setup.sh stich_recipes postgres
```

## Admin Approval Workflow

The database supports a three-state approval workflow for recipes:

1. **Pending** (default): Recipe submitted but not yet reviewed
2. **Approved**: Recipe reviewed and approved by admin
3. **Rejected**: Recipe reviewed and rejected by admin

### Admin Operations

**Get pending recipes:**
```sql
-- See database/queries/recipe_queries.sql
SELECT * FROM recipes WHERE status = 'pending';
```

**Approve a recipe:**
```sql
UPDATE recipes SET status = 'approved' WHERE recipe_id = :recipe_id;
```

**Reject a recipe:**
```sql
UPDATE recipes SET status = 'rejected' WHERE recipe_id = :recipe_id;
```

## Full-Text Search

The database includes optimized full-text search capabilities.

### Search Functions

**1. General Text Search:**
```sql
SELECT * FROM search_recipes_by_text('chocolate');
```

**2. Ingredient Search:**
```sql
SELECT * FROM search_recipes_by_ingredients('tomato');
```

**3. Advanced Search with Filters:**
```sql
SELECT * FROM search_recipes_advanced(
  search_term := 'pasta',
  category_filter := 'cat-2222-3333-4444-555555555555',
  status_filter := 'approved',
  max_prep_time := 45
);
```

### Search Indexes

- **GIN Index on Title/Description**: Fast full-text search
- **GIN Index on Ingredients JSONB**: Fast JSON field search
- Both indexes are automatically used by PostgreSQL query optimizer

## API Endpoint Recommendations

### Authentication

```
POST   /api/auth/signup      - Create new user account
POST   /api/auth/login       - Authenticate user
POST   /api/auth/logout      - End user session
GET    /api/auth/me          - Get current user info
```

### Users

```
GET    /api/users/:id        - Get user profile
PATCH  /api/users/:id        - Update user profile
DELETE /api/users/:id        - Delete user account
GET    /api/users/:id/recipes        - Get user's recipes
GET    /api/users/:id/favorites      - Get user's favorites
GET    /api/users/:id/statistics     - Get user statistics
```

### Recipes

```
GET    /api/recipes                   - List all approved recipes
GET    /api/recipes/:id               - Get single recipe
POST   /api/recipes                   - Create new recipe (auth required)
PATCH  /api/recipes/:id               - Update recipe (author/admin only)
DELETE /api/recipes/:id               - Delete recipe (author/admin only)
POST   /api/recipes/:id/like          - Increment like count
DELETE /api/recipes/:id/like          - Decrement like count
GET    /api/recipes/search            - Search recipes (query params)
GET    /api/recipes/popular           - Get most liked recipes
GET    /api/recipes/recent            - Get recently added recipes
```

### Categories

```
GET    /api/categories                - List all categories
GET    /api/categories/:id            - Get single category
GET    /api/categories/:id/recipes    - Get recipes by category
```

### Favorites

```
GET    /api/favorites                 - Get current user's favorites
POST   /api/favorites/:recipeId       - Add to favorites
DELETE /api/favorites/:recipeId       - Remove from favorites
```

### Admin

```
GET    /api/admin/recipes/pending     - Get pending recipes
PATCH  /api/admin/recipes/:id/approve - Approve recipe
PATCH  /api/admin/recipes/:id/reject  - Reject recipe
GET    /api/admin/users               - List all users
PATCH  /api/admin/users/:id/role      - Change user role
GET    /api/admin/statistics          - Get system statistics
```

## Security Recommendations

### Password Hashing

**Always use bcrypt or argon2 for password hashing:**

```javascript
// Node.js example
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash(plainPassword, 10);
const isValid = await bcrypt.compare(plainPassword, hashedPassword);
```

### SQL Injection Prevention

- Always use parameterized queries (prepared statements)
- Never concatenate user input directly into SQL strings
- Use ORM/query builders when possible (Prisma, TypeORM, etc.)

### Authentication & Authorization

- Implement JWT or session-based authentication
- Verify user identity before recipe modifications
- Check admin role before approval/rejection operations
- Implement rate limiting on API endpoints

## Performance Optimization

### Indexing Strategy

All critical foreign keys and frequently queried columns are indexed:
- User email (for login lookups)
- Recipe author_id (for user's recipes)
- Recipe category_id (for category filtering)
- Recipe status (for approval workflow)
- Favorites user_id and recipe_id (for favorite lookups)

### Query Optimization Tips

1. **Use specific column selection**: Avoid `SELECT *` in production
2. **Leverage prepared statements**: Improves query planning
3. **Use pagination**: Limit result sets with LIMIT/OFFSET
4. **Monitor slow queries**: Use PostgreSQL's pg_stat_statements

### Caching Recommendations

Consider caching:
- Category list (rarely changes)
- Popular recipes (update hourly)
- User favorites count
- Recipe statistics

## Backup & Maintenance

### Regular Backups

```bash
# Full database backup
pg_dump -U postgres stich_recipes > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U postgres stich_recipes < backup_20250117.sql
```

### Maintenance Tasks

```sql
-- Vacuum and analyze (run weekly)
VACUUM ANALYZE;

-- Reindex (if performance degrades)
REINDEX DATABASE stich_recipes;
```

## Next Steps

1. **Choose a backend framework** (Node.js/Express, Python/FastAPI, etc.)
2. **Implement authentication** (JWT, sessions, OAuth)
3. **Create API endpoints** using the recommended structure above
4. **Add frontend integration** using existing TypeScript types
5. **Set up deployment** (Docker, cloud hosting)
6. **Implement file upload** for recipe images (S3, Cloudinary)
7. **Add monitoring** (logging, error tracking, analytics)

## Support & Resources

- **PostgreSQL Documentation**: https://www.postgresql.org/docs/
- **JSONB Guide**: https://www.postgresql.org/docs/current/datatype-json.html
- **Full-Text Search**: https://www.postgresql.org/docs/current/textsearch.html
- **Query Examples**: See `database/queries/` directory

For scalability features and future expansions, see [SCALABILITY.md](file:///c:/Users/emin/Desktop/stich/database/SCALABILITY.md).
