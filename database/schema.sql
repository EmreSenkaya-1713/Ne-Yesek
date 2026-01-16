-- =====================================================
-- Food Recipe App - PostgreSQL Database Schema
-- =====================================================
-- Version: 1.0
-- Description: Complete database schema for recipe management
-- with user authentication, categories, favorites, and admin approval
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================

-- User role enumeration
CREATE TYPE user_role AS ENUM ('admin', 'user');

-- Recipe status enumeration (for admin approval workflow)
CREATE TYPE recipe_status AS ENUM ('pending', 'approved', 'rejected');

-- =====================================================
-- TABLES
-- =====================================================

-- Users Table
-- Stores user accounts with authentication and role information
CREATE TABLE users (
  user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL, -- Store bcrypt hashed password
  role user_role DEFAULT 'user' NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Categories Table
-- Recipe categories (dessert, meal, drink, etc.)
CREATE TABLE categories (
  category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50), -- Icon identifier for UI
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recipes Table
-- Main recipe storage with ingredients, steps, and approval status
CREATE TABLE recipes (
  recipe_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  author_id UUID NOT NULL,
  category_id UUID,
  ingredients JSONB NOT NULL, -- Array of {name: string, amount: string}
  steps JSONB NOT NULL, -- Array of {order: number, description: string}
  image VARCHAR(500), -- URL or file path
  status recipe_status DEFAULT 'pending' NOT NULL,
  prep_time INTEGER, -- Preparation time in minutes
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  CONSTRAINT fk_recipes_author 
    FOREIGN KEY (author_id) 
    REFERENCES users(user_id) 
    ON DELETE CASCADE,
  
  CONSTRAINT fk_recipes_category 
    FOREIGN KEY (category_id) 
    REFERENCES categories(category_id) 
    ON DELETE SET NULL,
  
  -- Constraints
  CONSTRAINT prep_time_positive CHECK (prep_time IS NULL OR prep_time > 0),
  CONSTRAINT likes_non_negative CHECK (likes >= 0)
);

-- Favorites Table (Junction Table for N:M relationship)
-- Manages user's favorite recipes
CREATE TABLE favorites (
  favorite_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  recipe_id UUID NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  CONSTRAINT fk_favorites_user 
    FOREIGN KEY (user_id) 
    REFERENCES users(user_id) 
    ON DELETE CASCADE,
  
  CONSTRAINT fk_favorites_recipe 
    FOREIGN KEY (recipe_id) 
    REFERENCES recipes(recipe_id) 
    ON DELETE CASCADE,
  
  -- Prevent duplicate favorites
  CONSTRAINT unique_user_recipe UNIQUE(user_id, recipe_id)
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Categories indexes
CREATE INDEX idx_categories_name ON categories(name);

-- Recipes indexes
CREATE INDEX idx_recipes_author ON recipes(author_id);
CREATE INDEX idx_recipes_category ON recipes(category_id);
CREATE INDEX idx_recipes_status ON recipes(status);
CREATE INDEX idx_recipes_created_at ON recipes(created_at DESC);

-- Full-text search index for recipes (title and description)
CREATE INDEX idx_recipes_search ON recipes 
  USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- GIN index for JSONB ingredients search
CREATE INDEX idx_recipes_ingredients_gin ON recipes USING gin(ingredients);

-- Favorites indexes
CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_recipe ON favorites(recipe_id);

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE users IS 'User accounts with authentication and authorization';
COMMENT ON TABLE categories IS 'Recipe categories (dessert, meal, drink, etc.)';
COMMENT ON TABLE recipes IS 'Recipe details with ingredients, steps, and approval workflow';
COMMENT ON TABLE favorites IS 'User favorite recipes (N:M junction table)';

COMMENT ON COLUMN recipes.status IS 'Admin approval status: pending (default), approved, or rejected';
COMMENT ON COLUMN recipes.ingredients IS 'JSON array: [{name: string, amount: string}]';
COMMENT ON COLUMN recipes.steps IS 'JSON array: [{order: number, description: string}]';
COMMENT ON COLUMN users.password IS 'Bcrypt hashed password - never store plain text!';
