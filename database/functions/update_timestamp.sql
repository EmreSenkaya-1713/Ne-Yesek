-- =====================================================
-- Database Functions: Update Timestamp Trigger
-- =====================================================
-- Description: Automatically updates the 'updated_at' column
-- whenever a row is modified in tables with this trigger
-- =====================================================

-- Create trigger function
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to users table
CREATE TRIGGER update_users_timestamp
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- Apply trigger to recipes table
CREATE TRIGGER update_recipes_timestamp
  BEFORE UPDATE ON recipes
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- Usage notes:
-- This trigger automatically runs before any UPDATE operation
-- on the users and recipes tables, setting updated_at to current time
