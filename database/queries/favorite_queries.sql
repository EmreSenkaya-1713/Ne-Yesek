-- =====================================================
-- Favorite Queries
-- =====================================================
-- Common SQL queries for favorite operations
-- =====================================================

-- =====================================================
-- ADD/REMOVE FAVORITES
-- =====================================================

-- Add recipe to favorites
INSERT INTO favorites (user_id, recipe_id)
VALUES (:user_id, :recipe_id)
ON CONFLICT (user_id, recipe_id) DO NOTHING
RETURNING favorite_id, user_id, recipe_id, created_at;

-- Remove recipe from favorites
DELETE FROM favorites
WHERE user_id = :user_id
  AND recipe_id = :recipe_id
RETURNING favorite_id;

-- Toggle favorite (add if not exists, remove if exists)
-- This is a two-step operation in SQL
-- Step 1: Check if exists
SELECT EXISTS(
  SELECT 1 FROM favorites 
  WHERE user_id = :user_id AND recipe_id = :recipe_id
) as is_favorited;

-- Step 2a: If not favorited, insert
INSERT INTO favorites (user_id, recipe_id)
VALUES (:user_id, :recipe_id);

-- Step 2b: If already favorited, delete
DELETE FROM favorites
WHERE user_id = :user_id AND recipe_id = :recipe_id;

-- =====================================================
-- CHECK FAVORITE STATUS
-- =====================================================

-- Check if recipe is favorited by user
SELECT EXISTS(
  SELECT 1 FROM favorites
  WHERE user_id = :user_id
    AND recipe_id = :recipe_id
) as is_favorited;

-- Check multiple recipes' favorite status at once
SELECT 
  recipe_id,
  EXISTS(
    SELECT 1 FROM favorites f
    WHERE f.recipe_id = r.recipe_id
      AND f.user_id = :user_id
  ) as is_favorited
FROM recipes r
WHERE r.recipe_id = ANY(:recipe_ids::uuid[]);

-- =====================================================
-- GET FAVORITES
-- =====================================================

-- Get all favorite recipes for a user (detailed)
SELECT 
  f.favorite_id,
  f.created_at as favorited_at,
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  r.author_id,
  u.name as author_name,
  c.category_id,
  c.name as category_name,
  c.icon as category_icon
FROM favorites f
JOIN recipes r ON f.recipe_id = r.recipe_id
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE f.user_id = :user_id
  AND r.status = 'approved'
ORDER BY f.created_at DESC;

-- Get favorite recipes by category
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  u.name as author_name,
  f.created_at as favorited_at
FROM favorites f
JOIN recipes r ON f.recipe_id = r.recipe_id
JOIN users u ON r.author_id = u.user_id
WHERE f.user_id = :user_id
  AND r.category_id = :category_id
  AND r.status = 'approved'
ORDER BY f.created_at DESC;

-- Get recent favorites (last 10)
SELECT 
  r.recipe_id,
  r.title,
  r.image,
  u.name as author_name,
  f.created_at as favorited_at
FROM favorites f
JOIN recipes r ON f.recipe_id = r.recipe_id
JOIN users u ON r.author_id = u.user_id
WHERE f.user_id = :user_id
  AND r.status = 'approved'
ORDER BY f.created_at DESC
LIMIT 10;

-- =====================================================
-- FAVORITE STATISTICS
-- =====================================================

-- Count user's total favorites
SELECT COUNT(*) as favorite_count
FROM favorites
WHERE user_id = :user_id;

-- Get favorite count by category
SELECT 
  c.category_id,
  c.name as category_name,
  COUNT(f.favorite_id) as favorite_count
FROM categories c
LEFT JOIN recipes r ON c.category_id = r.category_id
LEFT JOIN favorites f ON r.recipe_id = f.recipe_id AND f.user_id = :user_id
WHERE r.status = 'approved' OR r.recipe_id IS NULL
GROUP BY c.category_id, c.name
ORDER BY favorite_count DESC;

-- Get most favorited recipes (global)
SELECT 
  r.recipe_id,
  r.title,
  r.image,
  u.name as author_name,
  COUNT(f.favorite_id) as favorite_count
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN favorites f ON r.recipe_id = f.recipe_id
WHERE r.status = 'approved'
GROUP BY r.recipe_id, r.title, r.image, u.name
ORDER BY favorite_count DESC
LIMIT 20;

-- =====================================================
-- USER FAVORITE INSIGHTS
-- =====================================================

-- Get user's favorite categories (based on their favorites)
SELECT 
  c.category_id,
  c.name as category_name,
  COUNT(f.favorite_id) as count,
  ROUND(100.0 * COUNT(f.favorite_id) / NULLIF(
    (SELECT COUNT(*) FROM favorites WHERE user_id = :user_id), 0
  ), 2) as percentage
FROM favorites f
JOIN recipes r ON f.recipe_id = r.recipe_id
JOIN categories c ON r.category_id = c.category_id
WHERE f.user_id = :user_id
GROUP BY c.category_id, c.name
ORDER BY count DESC;

-- Get recommended recipes (based on favorite categories)
-- This finds approved recipes in user's favorite categories
-- that they haven't favorited yet
SELECT DISTINCT
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  u.name as author_name,
  c.name as category_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'approved'
  AND r.category_id IN (
    -- User's most favorited categories
    SELECT c2.category_id
    FROM favorites f2
    JOIN recipes r2 ON f2.recipe_id = r2.recipe_id
    JOIN categories c2 ON r2.category_id = c2.category_id
    WHERE f2.user_id = :user_id
    GROUP BY c2.category_id
    ORDER BY COUNT(*) DESC
    LIMIT 3
  )
  AND r.recipe_id NOT IN (
    -- Exclude already favorited recipes
    SELECT recipe_id FROM favorites WHERE user_id = :user_id
  )
ORDER BY r.likes DESC, r.created_at DESC
LIMIT 10;

-- =====================================================
-- CLEANUP OPERATIONS
-- =====================================================

-- Remove all favorites for a user (e.g., on account deletion)
-- Note: This happens automatically on user deletion via CASCADE
DELETE FROM favorites
WHERE user_id = :user_id;

-- Remove all favorites for a recipe (e.g., on recipe deletion)
-- Note: This happens automatically on recipe deletion via CASCADE
DELETE FROM favorites
WHERE recipe_id = :recipe_id;
