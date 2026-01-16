# Scalability Roadmap

## Overview

This document outlines potential features and database extensions to scale the Food Recipe App beyond the core functionality. Each feature includes database schema changes and implementation considerations.

---

## 🗄️ Pantry (Kiler) Management

**Feature**: Allow users to track ingredients they have at home and get recipe suggestions based on available ingredients.

### New Tables

```sql
-- User's pantry items
CREATE TABLE pantry_items (
  pantry_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  ingredient_name VARCHAR(255) NOT NULL,
  quantity DECIMAL(10, 2),
  unit VARCHAR(50), -- e.g., 'kg', 'lb', 'cups', 'pieces'
  expiry_date DATE,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_ingredient UNIQUE(user_id, ingredient_name)
);

CREATE INDEX idx_pantry_user ON pantry_items(user_id);
CREATE INDEX idx_pantry_expiry ON pantry_items(expiry_date);
```

### Features to Implement

1. **Ingredient Matching**: Find recipes that can be made with available pantry items
2. **Shopping List**: Auto-generate shopping lists for recipes based on missing ingredients
3. **Expiry Notifications**: Alert users about ingredients nearing expiry
4. **Waste Reduction**: Suggest recipes using soon-to-expire ingredients

### Example Query

```sql
-- Find recipes user can make with pantry items
SELECT 
  r.recipe_id,
  r.title,
  COUNT(DISTINCT ing->>'name') as total_ingredients,
  COUNT(DISTINCT p.ingredient_name) as available_ingredients,
  ROUND(100.0 * COUNT(DISTINCT p.ingredient_name) / 
        NULLIF(COUNT(DISTINCT ing->>'name'), 0), 2) as match_percentage
FROM recipes r
CROSS JOIN LATERAL jsonb_array_elements(r.ingredients) AS ing
LEFT JOIN pantry_items p 
  ON p.user_id = :user_id 
  AND LOWER(ing->>'name') LIKE '%' || LOWER(p.ingredient_name) || '%'
WHERE r.status = 'approved'
GROUP BY r.recipe_id, r.title
HAVING COUNT(DISTINCT p.ingredient_name) > 0
ORDER BY match_percentage DESC;
```

---

## ⭐ Comments & Ratings System

**Feature**: Allow users to comment on and rate recipes.

### New Tables

```sql
-- Recipe ratings
CREATE TABLE ratings (
  rating_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_recipe_rating UNIQUE(user_id, recipe_id)
);

-- Recipe comments
CREATE TABLE comments (
  comment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES comments(comment_id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT comment_length CHECK (char_length(comment_text) >= 1 AND char_length(comment_text) <= 2000)
);

CREATE INDEX idx_ratings_recipe ON ratings(recipe_id);
CREATE INDEX idx_ratings_user ON ratings(user_id);
CREATE INDEX idx_comments_recipe ON comments(recipe_id);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id);
```

### Features to Implement

1. **Average Rating Display**: Show average rating for each recipe
2. **Rating Distribution**: Show 5-star rating breakdown
3. **Nested Comments**: Support threaded discussions (replies to comments)
4. **Comment Moderation**: Admin approval for comments (similar to recipes)
5. **Upvote System**: Allow users to upvote helpful comments

### Example Queries

```sql
-- Get recipe with average rating
SELECT 
  r.*,
  COALESCE(ROUND(AVG(rt.rating), 2), 0) as avg_rating,
  COUNT(rt.rating_id) as rating_count
FROM recipes r
LEFT JOIN ratings rt ON r.recipe_id = rt.recipe_id
WHERE r.recipe_id = :recipe_id
GROUP BY r.recipe_id;

-- Get comments with user info (top-level only)
SELECT 
  c.comment_id,
  c.comment_text,
  c.created_at,
  u.name as user_name,
  u.user_id,
  (SELECT COUNT(*) FROM comments WHERE parent_comment_id = c.comment_id) as reply_count
FROM comments c
JOIN users u ON c.user_id = u.user_id
WHERE c.recipe_id = :recipe_id AND c.parent_comment_id IS NULL
ORDER BY c.created_at DESC;
```

---

## 📅 Meal Planner

**Feature**: Allow users to plan meals for upcoming days/weeks.

### New Tables

```sql
-- Meal plans
CREATE TABLE meal_plans (
  meal_plan_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  name VARCHAR(255), -- e.g., "Week 1 - January 2025"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- Individual meals in the plan
CREATE TABLE planned_meals (
  planned_meal_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meal_plan_id UUID NOT NULL REFERENCES meal_plans(meal_plan_id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(recipe_id) ON DELETE SET NULL,
  meal_date DATE NOT NULL,
  meal_type VARCHAR(50) NOT NULL, -- 'breakfast', 'lunch', 'dinner', 'snack'
  servings INTEGER DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT servings_positive CHECK (servings > 0)
);

CREATE INDEX idx_meal_plans_user ON meal_plans(user_id);
CREATE INDEX idx_planned_meals_plan ON planned_meals(meal_plan_id);
CREATE INDEX idx_planned_meals_date ON planned_meals(meal_date);
```

### Features to Implement

1. **Calendar View**: Visual calendar showing planned meals
2. **Drag & Drop**: Easy meal rescheduling
3. **Shopping List Generator**: Compile all ingredients for the week
4. **Serving Adjustments**: Scale ingredient quantities based on servings
5. **Meal Templates**: Reuse successful meal plans
6. **Nutritional Summary**: Weekly macro/calorie totals (requires nutritional data)

### Example Queries

```sql
-- Get week's meal plan
SELECT 
  pm.meal_date,
  pm.meal_type,
  pm.servings,
  r.title as recipe_title,
  r.recipe_id,
  r.image,
  r.prep_time
FROM planned_meals pm
LEFT JOIN recipes r ON pm.recipe_id = r.recipe_id
WHERE pm.meal_plan_id = :meal_plan_id
  AND pm.meal_date BETWEEN :start_date AND :end_date
ORDER BY pm.meal_date, 
  CASE pm.meal_type 
    WHEN 'breakfast' THEN 1
    WHEN 'lunch' THEN 2
    WHEN 'dinner' THEN 3
    WHEN 'snack' THEN 4
  END;

-- Generate shopping list for meal plan
SELECT 
  ing->>'name' as ingredient_name,
  ing->>'amount' as amount_per_serving,
  SUM(pm.servings) as total_servings,
  COUNT(DISTINCT pm.recipe_id) as used_in_recipes
FROM planned_meals pm
JOIN recipes r ON pm.recipe_id = r.recipe_id
CROSS JOIN LATERAL jsonb_array_elements(r.ingredients) AS ing
WHERE pm.meal_plan_id = :meal_plan_id
GROUP BY ing->>'name', ing->>'amount'
ORDER BY ing->>'name';
```

---

## 🔔 Notifications System

**Feature**: Notify users about recipe approvals, comments, new favorites, etc.

### New Tables

```sql
CREATE TYPE notification_type AS ENUM (
  'recipe_approved',
  'recipe_rejected',
  'new_comment',
  'comment_reply',
  'new_follower',
  'favorite_added'
);

CREATE TABLE notifications (
  notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  notification_type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  related_recipe_id UUID REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  related_user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
```

---

## 👥 Social Features

**Feature**: Follow users, share recipes, create collections.

### New Tables

```sql
-- User follows
CREATE TABLE user_follows (
  follow_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT no_self_follow CHECK (follower_id != following_id),
  CONSTRAINT unique_follow UNIQUE(follower_id, following_id)
);

-- Recipe collections
CREATE TABLE collections (
  collection_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE collection_recipes (
  collection_id UUID NOT NULL REFERENCES collections(collection_id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  PRIMARY KEY (collection_id, recipe_id)
);
```

---

## 📊 Analytics & Insights

**Feature**: Track recipe views, cooking attempts, success rates.

### New Tables

```sql
-- Recipe views tracking
CREATE TABLE recipe_views (
  view_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
  ip_address INET,
  user_agent TEXT,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Track when users mark recipes as "cooked"
CREATE TABLE recipe_attempts (
  attempt_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  success_rating INTEGER CHECK (success_rating >= 1 AND success_rating <= 5),
  notes TEXT,
  cooked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🌍 Multi-language Support

**Feature**: Recipes in multiple languages.

### Schema Changes

```sql
-- Add language columns to recipes
ALTER TABLE recipes ADD COLUMN language VARCHAR(5) DEFAULT 'en';
ALTER TABLE recipes ADD COLUMN original_recipe_id UUID REFERENCES recipes(recipe_id);

-- Track translations
CREATE TABLE recipe_translations (
  translation_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  original_recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  translated_recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  language VARCHAR(5) NOT NULL,
  translator_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(original_recipe_id, language)
);
```

---

## 🏷️ Tags System

**Feature**: Flexible tagging for recipes (vegan, gluten-free, quick, etc.)

### New Tables

```sql
CREATE TABLE tags (
  tag_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) UNIQUE NOT NULL,
  category VARCHAR(50), -- 'dietary', 'cuisine', 'difficulty', 'time'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE recipe_tags (
  recipe_id UUID NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(tag_id) ON DELETE CASCADE,
  
  PRIMARY KEY (recipe_id, tag_id)
);

INSERT INTO tags (name, category) VALUES
  ('Vegan', 'dietary'),
  ('Gluten-Free', 'dietary'),
  ('Low-Carb', 'dietary'),
  ('Italian', 'cuisine'),
  ('Asian', 'cuisine'),
  ('Quick', 'time'),
  ('Easy', 'difficulty');
```

---

## Implementation Priority

We recommend implementing features in this order:

1. **Comments & Ratings** (High user engagement)
2. **Tags System** (Easy to implement, high value)
3. **Notifications** (Enhances user experience)
4. **Meal Planner** (Unique value proposition)
5. **Social Features** (Community building)
6. **Pantry Management** (Complex but very valuable)
7. **Analytics** (Business intelligence)
8. **Multi-language** (International expansion)

Each feature can be implemented independently without affecting existing functionality.
