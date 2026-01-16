-- =====================================================
-- Recipe Queries
-- =====================================================
-- Common SQL queries for recipe operations
-- =====================================================

-- =====================================================
-- PUBLIC RECIPE VIEWING
-- =====================================================

-- Get all approved recipes (public view)
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.author_id,
  u.name as author_name,
  r.image,
  r.prep_time,
  r.likes,
  r.created_at,
  c.category_id,
  c.name as category_name,
  c.icon as category_icon
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'approved'
ORDER BY r.created_at DESC;

-- Get single recipe with full details
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.author_id,
  u.name as author_name,
  r.category_id,
  c.name as category_name,
  c.icon as category_icon,
  r.ingredients,
  r.steps,
  r.image,
  r.status,
  r.prep_time,
  r.likes,
  r.created_at,
  r.updated_at
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.recipe_id = :recipe_id;

-- Get recipes by category
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  u.name as author_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
WHERE r.category_id = :category_id
  AND r.status = 'approved'
ORDER BY r.created_at DESC;

-- Get popular recipes (most liked)
SELECT 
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
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'approved'
ORDER BY r.likes DESC, r.created_at DESC
LIMIT 10;

-- Get recent recipes
SELECT 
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
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'approved'
ORDER BY r.created_at DESC
LIMIT 20;

-- =====================================================
-- RECIPE CREATION & MODIFICATION
-- =====================================================

-- Create new recipe (status defaults to 'pending')
INSERT INTO recipes (
  title,
  description,
  author_id,
  category_id,
  ingredients,
  steps,
  image,
  prep_time
)
VALUES (
  :title,
  :description,
  :author_id,
  :category_id,
  :ingredients_json,
  :steps_json,
  :image_url,
  :prep_time
)
RETURNING recipe_id, title, status, created_at;

-- Update recipe (only by author or admin)
UPDATE recipes
SET
  title = COALESCE(:new_title, title),
  description = COALESCE(:new_description, description),
  category_id = COALESCE(:new_category_id, category_id),
  ingredients = COALESCE(:new_ingredients, ingredients),
  steps = COALESCE(:new_steps, steps),
  image = COALESCE(:new_image, image),
  prep_time = COALESCE(:new_prep_time, prep_time)
WHERE recipe_id = :recipe_id
  AND author_id = :user_id
RETURNING recipe_id, title, updated_at;

-- Delete recipe (only by author or admin)
DELETE FROM recipes
WHERE recipe_id = :recipe_id
  AND author_id = :user_id;

-- =====================================================
-- RECIPE ENGAGEMENT
-- =====================================================

-- Increment likes on a recipe
UPDATE recipes
SET likes = likes + 1
WHERE recipe_id = :recipe_id
RETURNING recipe_id, likes;

-- Decrement likes on a recipe
UPDATE recipes
SET likes = GREATEST(likes - 1, 0)
WHERE recipe_id = :recipe_id
RETURNING recipe_id, likes;

-- Get recipe with favorite status for specific user
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.prep_time,
  r.likes,
  u.name as author_name,
  c.name as category_name,
  EXISTS(
    SELECT 1 FROM favorites f 
    WHERE f.recipe_id = r.recipe_id 
    AND f.user_id = :current_user_id
  ) as is_favorited
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.recipe_id = :recipe_id
  AND r.status = 'approved';

-- =====================================================
-- ADMIN: RECIPE APPROVAL WORKFLOW
-- =====================================================

-- Get all pending recipes (admin only)
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.author_id,
  u.name as author_name,
  u.email as author_email,
  r.created_at,
  c.name as category_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'pending'
ORDER BY r.created_at ASC;

-- Approve recipe (admin only)
UPDATE recipes
SET status = 'approved'
WHERE recipe_id = :recipe_id
  AND status = 'pending'
RETURNING recipe_id, title, status, updated_at;

-- Reject recipe (admin only)
UPDATE recipes
SET status = 'rejected'
WHERE recipe_id = :recipe_id
  AND status = 'pending'
RETURNING recipe_id, title, status, updated_at;

-- Get all recipes with status filter (admin only)
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.status,
  r.created_at,
  u.name as author_name,
  c.name as category_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = :status_filter
ORDER BY r.created_at DESC;

-- Get recipe statistics (admin only)
SELECT 
  status,
  COUNT(*) as count,
  AVG(prep_time) as avg_prep_time,
  SUM(likes) as total_likes
FROM recipes
GROUP BY status;

-- =====================================================
-- SEARCH QUERIES
-- =====================================================

-- Search recipes by title
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  u.name as author_name,
  c.name as category_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
LEFT JOIN categories c ON r.category_id = c.category_id
WHERE r.status = 'approved'
  AND r.title ILIKE '%' || :search_term || '%'
ORDER BY r.created_at DESC;

-- Search recipes by ingredient (using JSONB)
SELECT 
  r.recipe_id,
  r.title,
  r.description,
  r.image,
  r.ingredients,
  u.name as author_name
FROM recipes r
JOIN users u ON r.author_id = u.user_id
WHERE r.status = 'approved'
  AND r.ingredients::text ILIKE '%' || :ingredient_name || '%'
ORDER BY r.created_at DESC;

-- Full-text search (using the search function)
SELECT * FROM search_recipes_by_text(:search_term);
