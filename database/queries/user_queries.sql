-- =====================================================
-- User Queries
-- =====================================================
-- Common SQL queries for user-related operations
-- =====================================================

-- =====================================================
-- AUTHENTICATION
-- =====================================================

-- Get user by email (for login)
-- Replace :email with actual email
SELECT 
  user_id,
  name,
  email,
  password, -- Compare with bcrypt
  role,
  created_at
FROM users
WHERE email = :email;

-- Create new user (signup)
-- Replace placeholders with actual values
INSERT INTO users (name, email, password, role)
VALUES (:name, :email, :hashed_password, 'user')
RETURNING user_id, name, email, role, created_at;

-- =====================================================
-- USER PROFILE
-- =====================================================

-- Get user profile by ID
SELECT 
  user_id,
  name,
  email,
  role,
  created_at,
  updated_at
FROM users
WHERE user_id = :user_id;

-- Update user profile
UPDATE users
SET 
  name = COALESCE(:new_name, name),
  email = COALESCE(:new_email, email)
WHERE user_id = :user_id
RETURNING user_id, name, email, role, updated_at;

-- Change password
UPDATE users
SET password = :new_hashed_password
WHERE user_id = :user_id
RETURNING user_id, updated_at;

-- =====================================================
-- USER'S RECIPES
-- =====================================================

-- Get all recipes created by user
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.status,
  r.prep_time,
  r.likes,
  r.created_at,
  c.name as category_name,
  c.icon as category_icon
FROM recipes r
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.author_id = :user_id
ORDER BY r.created_at DESC;

-- Get user's approved recipes only
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  c.name as category_name
FROM recipes r
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.author_id = :user_id 
  AND r.status = 'approved'
ORDER BY r.created_at DESC;

-- Count user's recipes by status
SELECT 
  status,
  COUNT(*) as count
FROM recipes
WHERE author_id = :user_id
GROUP BY status;

-- =====================================================
-- USER'S FAVORITES
-- =====================================================

-- Get all favorite recipes for a user
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  r.author_id,
  u.name as author_name,
  c.name as category_name,
  f.created_at as favorited_at
FROM favorites f
JOIN recipes r ON f.recipe_id = r.recipe_id
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE f.user_id = :user_id
  AND r.status = 'approved'
ORDER BY f.created_at DESC;

-- Count user's favorites
SELECT COUNT(*) as favorite_count
FROM favorites
WHERE user_id = :user_id;

-- =====================================================
-- USER STATISTICS
-- =====================================================

-- Get comprehensive user statistics
SELECT 
  u.user_id,
  u.name,
  u.email,
  u.role,
  (SELECT COUNT(*) FROM recipes WHERE author_id = u.user_id) as total_recipes,
  (SELECT COUNT(*) FROM recipes WHERE author_id = u.user_id AND status = 'approved') as approved_recipes,
  (SELECT COUNT(*) FROM recipes WHERE author_id = u.user_id AND status = 'pending') as pending_recipes,
  (SELECT COUNT(*) FROM favorites WHERE user_id = u.user_id) as total_favorites,
  (SELECT COALESCE(SUM(likes), 0) FROM recipes WHERE author_id = u.user_id) as total_likes_received
FROM users u
WHERE u.user_id = :user_id;

-- =====================================================
-- ADMIN: USER MANAGEMENT
-- =====================================================

-- Get all users (admin only)
SELECT 
  user_id,
  name,
  email,
  role,
  created_at,
  (SELECT COUNT(*) FROM recipes WHERE author_id = users.user_id) as recipe_count
FROM users
ORDER BY created_at DESC;

-- Promote user to admin (admin only)
UPDATE users
SET role = 'admin'
WHERE user_id = :user_id
RETURNING user_id, name, email, role;

-- Delete user account (cascade deletes recipes and favorites)
DELETE FROM users
WHERE user_id = :user_id;
