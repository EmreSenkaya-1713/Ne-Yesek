# =====================================================
# Database Setup Script - Windows PowerShell
# =====================================================
# Usage: .\setup.ps1 -DatabaseName "stich_recipes" -Username "postgres"
# =====================================================

param(
    [Parameter(Mandatory=$false)]
    [string]$DatabaseName = "stich_recipes",
    
    [Parameter(Mandatory=$false)]
    [string]$Username = "postgres",
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipSeedData
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Food Recipe App - Database Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if psql is available
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $psqlPath) {
    Write-Host "ERROR: PostgreSQL 'psql' command not found!" -ForegroundColor Red
    Write-Host "Please ensure PostgreSQL is installed and in your PATH." -ForegroundColor Yellow
    exit 1
}

Write-Host "✓ PostgreSQL found: $($psqlPath.Source)" -ForegroundColor Green
Write-Host ""

# Step 1: Create database
Write-Host "Step 1: Creating database '$DatabaseName'..." -ForegroundColor Yellow
$createDbQuery = "SELECT 1 FROM pg_database WHERE datname = '$DatabaseName'"
$dbExists = psql -U $Username -d postgres -t -c $createDbQuery 2>$null

if ($dbExists -match "1") {
    Write-Host "⚠ Database '$DatabaseName' already exists." -ForegroundColor Yellow
    $response = Read-Host "Do you want to DROP and recreate it? (yes/no)"
    
    if ($response -eq "yes") {
        Write-Host "Dropping database..." -ForegroundColor Yellow
        psql -U $Username -d postgres -c "DROP DATABASE $DatabaseName;" 2>$null
        psql -U $Username -d postgres -c "CREATE DATABASE $DatabaseName;"
        Write-Host "✓ Database recreated" -ForegroundColor Green
    } else {
        Write-Host "Using existing database." -ForegroundColor Yellow
    }
} else {
    psql -U $Username -d postgres -c "CREATE DATABASE $DatabaseName;"
    Write-Host "✓ Database created" -ForegroundColor Green
}

Write-Host ""

# Step 2: Run schema
Write-Host "Step 2: Creating tables and indexes..." -ForegroundColor Yellow
psql -U $Username -d $DatabaseName -f "database\schema.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Schema created successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Schema creation failed" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 3: Create functions
Write-Host "Step 3: Creating database functions..." -ForegroundColor Yellow
psql -U $Username -d $DatabaseName -f "database\functions\update_timestamp.sql"
psql -U $Username -d $DatabaseName -f "database\functions\search_recipes.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Functions created successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Function creation failed" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 4: Load seed data (optional)
if (-not $SkipSeedData) {
    Write-Host "Step 4: Loading seed data..." -ForegroundColor Yellow
    psql -U $Username -d $DatabaseName -f "database\migrations\002_seed_data.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Seed data loaded successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Seed data loading failed" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Step 4: Skipping seed data (as requested)" -ForegroundColor Yellow
}

Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Database: $DatabaseName" -ForegroundColor White
Write-Host "User: $Username" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Update your .env file with database connection string"
Write-Host "2. Install a PostgreSQL client library (e.g., 'pg' for Node.js)"
Write-Host "3. Import database/types.ts for TypeScript type safety"
Write-Host "4. Review example queries in database/queries/"
Write-Host ""

if (-not $SkipSeedData) {
    Write-Host "Default users created:" -ForegroundColor Cyan
    Write-Host "  Admin: admin@stich.com / Admin123!" -ForegroundColor White
    Write-Host "  User:  user@stich.com / User123!" -ForegroundColor White
    Write-Host ""
    Write-Host "  (Note: These passwords are placeholders. Update seed data with real bcrypt hashes!)" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Happy coding! 🎉" -ForegroundColor Green
