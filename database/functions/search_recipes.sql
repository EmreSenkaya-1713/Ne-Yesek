-- =====================================================
-- Database Functions: Recipe Search
-- =====================================================
-- Description: Full-text search functions for recipes
-- Searches in title, description, and ingredients
-- =====================================================

-- Function 1: Search recipes by any text (title, description, ingredients)
CREATE OR REPLACE FUNCTION search_recipes_by_text(search_term TEXT)
RETURNS TABLE(
  recipe_id UUID,
  title VARCHAR,
  description TEXT,
  relevance REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.recipe_id,
    r.title,
    r.description,
    ts_rank(
      to_tsvector('english', r.title || ' ' || COALESCE(r.description, '')), 
      plainto_tsquery('english', search_term)
    ) as relevance
  FROM recipes r
  WHERE 
    -- Full-text search on title and description
    to_tsvector('english', r.title || ' ' || COALESCE(r.description, '')) 
      @@ plainto_tsquery('english', search_term)
    OR
    -- JSON search on ingredients
    r.ingredients::text ILIKE '%' || search_term || '%'
  ORDER BY relevance DESC;
END;
$$ LANGUAGE plpgsql;

-- Function 2: Search specifically in ingredients
CREATE OR REPLACE FUNCTION search_recipes_by_ingredients(ingredient_name TEXT)
RETURNS TABLE(
  recipe_id UUID,
  title VARCHAR,
  matching_ingredients JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.recipe_id,
    r.title,
    r.ingredients
  FROM recipes r
  WHERE 
    r.ingredients::text ILIKE '%' || ingredient_name || '%'
  ORDER BY r.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Function 3: Advanced search with filters
CREATE OR REPLACE FUNCTION search_recipes_advanced(
  search_term TEXT DEFAULT NULL,
  category_filter UUID DEFAULT NULL,
  status_filter recipe_status DEFAULT 'approved',
  max_prep_time INTEGER DEFAULT NULL
)
RETURNS TABLE(
  recipe_id UUID,
  title VARCHAR,
  description TEXT,
  category_name VARCHAR,
  prep_time INTEGER,
  relevance REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.recipe_id,
    r.title,
    r.description,
    c.name as category_name,
    r.prep_time,
    CASE 
      WHEN search_term IS NOT NULL THEN
        ts_rank(
          to_tsvector('english', r.title || ' ' || COALESCE(r.description, '')), 
          plainto_tsquery('english', search_term)
        )
      ELSE 1.0
    END as relevance
  FROM recipes r
  LEFT JOIN categories c ON r.category_id = c.category_id
  WHERE 
    -- Status filter (default: approved only)
    r.status = status_filter
    -- Category filter (optional)
    AND (category_filter IS NULL OR r.category_id = category_filter)
    -- Prep time filter (optional)
    AND (max_prep_time IS NULL OR r.prep_time <= max_prep_time)
    -- Text search (optional)
    AND (
      search_term IS NULL 
      OR to_tsvector('english', r.title || ' ' || COALESCE(r.description, '')) 
         @@ plainto_tsquery('english', search_term)
      OR r.ingredients::text ILIKE '%' || search_term || '%'
    )
  ORDER BY relevance DESC, r.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- USAGE EXAMPLES
-- =====================================================

-- Example 1: Search for "chocolate" in any field
-- SELECT * FROM search_recipes_by_text('chocolate');

-- Example 2: Find recipes with specific ingredient
-- SELECT * FROM search_recipes_by_ingredients('tomato');

-- Example 3: Advanced search - chocolate desserts under 30 minutes
-- SELECT * FROM search_recipes_advanced(
--   search_term := 'chocolate',
--   category_filter := 'cat-1111-2222-3333-444444444444',
--   status_filter := 'approved',
--   max_prep_time := 30
-- );
