#!/bin/bash
# =====================================================
# Database Setup Script - Linux/Mac
# =====================================================
# Usage: ./setup.sh [database_name] [username]
# Example: ./setup.sh stich_recipes postgres
# =====================================================

# Default values
DATABASE_NAME=${1:-stich_recipes}
USERNAME=${2:-postgres}
SKIP_SEED=false

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}========================================"
echo -e "Food Recipe App - Database Setup"
echo -e "========================================${NC}"
echo ""

# Check if psql is available
if ! command -v psql &> /dev/null; then
    echo -e "${RED}ERROR: PostgreSQL 'psql' command not found!${NC}"
    echo -e "${YELLOW}Please ensure PostgreSQL is installed and in your PATH.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ PostgreSQL found: $(which psql)${NC}"
echo ""

# Step 1: Create database
echo -e "${YELLOW}Step 1: Creating database '$DATABASE_NAME'...${NC}"
DB_EXISTS=$(psql -U $USERNAME -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DATABASE_NAME'" 2>/dev/null)

if [ "$DB_EXISTS" = "1" ]; then
    echo -e "${YELLOW}⚠ Database '$DATABASE_NAME' already exists.${NC}"
    read -p "Do you want to DROP and recreate it? (yes/no): " response
    
    if [ "$response" = "yes" ]; then
        echo -e "${YELLOW}Dropping database...${NC}"
        psql -U $USERNAME -d postgres -c "DROP DATABASE $DATABASE_NAME;" 2>/dev/null
        psql -U $USERNAME -d postgres -c "CREATE DATABASE $DATABASE_NAME;"
        echo -e "${GREEN}✓ Database recreated${NC}"
    else
        echo -e "${YELLOW}Using existing database.${NC}"
    fi
else
    psql -U $USERNAME -d postgres -c "CREATE DATABASE $DATABASE_NAME;"
    echo -e "${GREEN}✓ Database created${NC}"
fi

echo ""

# Step 2: Run schema
echo -e "${YELLOW}Step 2: Creating tables and indexes...${NC}"
psql -U $USERNAME -d $DATABASE_NAME -f database/schema.sql

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Schema created successfully${NC}"
else
    echo -e "${RED}✗ Schema creation failed${NC}"
    exit 1
fi

echo ""

# Step 3: Create functions
echo -e "${YELLOW}Step 3: Creating database functions...${NC}"
psql -U $USERNAME -d $DATABASE_NAME -f database/functions/update_timestamp.sql
psql -U $USERNAME -d $DATABASE_NAME -f database/functions/search_recipes.sql

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Functions created successfully${NC}"
else
    echo -e "${RED}✗ Function creation failed${NC}"
    exit 1
fi

echo ""

# Step 4: Load seed data (optional)
if [ "$SKIP_SEED" = false ]; then
    echo -e "${YELLOW}Step 4: Loading seed data...${NC}"
    psql -U $USERNAME -d $DATABASE_NAME -f database/migrations/002_seed_data.sql
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Seed data loaded successfully${NC}"
    else
        echo -e "${RED}✗ Seed data loading failed${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}Step 4: Skipping seed data${NC}"
fi

echo ""

# Summary
echo -e "${CYAN}========================================"
echo -e "${GREEN}Setup Complete!${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""
echo -e "Database: ${DATABASE_NAME}"
echo -e "User: ${USERNAME}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Update your .env file with database connection string"
echo "2. Install a PostgreSQL client library (e.g., 'pg' for Node.js)"
echo "3. Import database/types.ts for TypeScript type safety"
echo "4. Review example queries in database/queries/"
echo ""

if [ "$SKIP_SEED" = false ]; then
    echo -e "${CYAN}Default users created:${NC}"
    echo -e "  Admin: admin@stich.com / Admin123!"
    echo -e "  User:  user@stich.com / User123!"
    echo ""
    echo -e "${YELLOW}  (Note: These passwords are placeholders. Update seed data with real bcrypt hashes!)${NC}"
    echo ""
fi

echo -e "${GREEN}Happy coding! 🎉${NC}"
