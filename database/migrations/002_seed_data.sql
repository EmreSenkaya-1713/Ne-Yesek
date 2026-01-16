-- =====================================================
-- Migration: 002_seed_data
-- Description: Sample data for development and testing
-- Date: 2025-12-17
-- =====================================================

-- Note: Passwords are bcrypt hashed versions of plain text passwords
-- For production, use proper password hashing library (bcrypt, argon2, etc.)
-- Below hashes are for demonstration only

-- =====================================================
-- USERS
-- =====================================================

-- Admin User (email: admin@stich.com, password: Admin123!)
-- Hash: $2b$10$YourBcryptHashHere (replace with actual bcrypt hash)
INSERT INTO users (user_id, name, email, password, role) VALUES
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Admin User', 'admin@stich.com', '$2b$10$placeholder.hash.for.Admin123!', 'admin');

-- Regular User (email: user@stich.com, password: User123!)
INSERT INTO users (user_id, name, email, password, role) VALUES
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'John Doe', 'user@stich.com', '$2b$10$placeholder.hash.for.User123!', 'user');

-- Additional regular users
INSERT INTO users (user_id, name, email, password, role) VALUES
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Sarah Johnson', 'sarah@example.com', '$2b$10$placeholder.hash.for.password', 'user'),
('d4e5f6a7-b8c9-0123-def1-234567890123', 'Michael Chen', 'michael@example.com', '$2b$10$placeholder.hash.for.password', 'user');

-- =====================================================
-- CATEGORIES
-- =====================================================

INSERT INTO categories (category_id, name, description, icon) VALUES
('cat-1111-2222-3333-444444444444', 'Desserts', 'Sweet treats and desserts', 'cake'),
('cat-2222-3333-4444-555555555555', 'Main Course', 'Main dishes and entrees', 'utensils'),
('cat-3333-4444-5555-666666666666', 'Breakfast', 'Breakfast and brunch recipes', 'sunrise'),
('cat-4444-5555-6666-777777777777', 'Drinks', 'Beverages and cocktails', 'coffee'),
('cat-5555-6666-7777-888888888888', 'Snacks', 'Quick bites and appetizers', 'cookie'),
('cat-6666-7777-8888-999999999999', 'Soup', 'Soups and stews', 'bowl');

-- =====================================================
-- RECIPES
-- =====================================================

-- Recipe 1: Chocolate Cake (Approved)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-1111-2222-3333-444444444444',
 'Classic Chocolate Cake',
 'A rich and moist chocolate cake perfect for any celebration',
 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
 'cat-1111-2222-3333-444444444444',
 '[
   {"name": "All-purpose flour", "amount": "2 cups"},
   {"name": "Sugar", "amount": "2 cups"},
   {"name": "Cocoa powder", "amount": "3/4 cup"},
   {"name": "Baking soda", "amount": "2 tsp"},
   {"name": "Eggs", "amount": "2 large"},
   {"name": "Milk", "amount": "1 cup"},
   {"name": "Vegetable oil", "amount": "1/2 cup"},
   {"name": "Vanilla extract", "amount": "2 tsp"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Preheat oven to 350°F (175°C). Grease and flour two 9-inch cake pans."},
   {"order": 2, "description": "In a large bowl, mix flour, sugar, cocoa, baking soda, and salt."},
   {"order": 3, "description": "Add eggs, milk, oil, and vanilla. Beat on medium speed for 2 minutes."},
   {"order": 4, "description": "Pour batter into prepared pans and bake for 30-35 minutes."},
   {"order": 5, "description": "Cool in pans for 10 minutes, then remove and cool completely."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1578985545062-69928b1d9587',
 'approved',
 45,
 15
);

-- Recipe 2: Turkish Coffee (Approved)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-2222-3333-4444-555555555555',
 'Authentic Turkish Coffee',
 'Traditional Turkish coffee with perfect foam',
 'c3d4e5f6-a7b8-9012-cdef-123456789012',
 'cat-4444-5555-6666-777777777777',
 '[
   {"name": "Finely ground Turkish coffee", "amount": "2 tsp"},
   {"name": "Cold water", "amount": "1 cup"},
   {"name": "Sugar", "amount": "1-2 tsp (optional)"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Add cold water to Turkish coffee pot (cezve)."},
   {"order": 2, "description": "Add coffee and sugar, stir well."},
   {"order": 3, "description": "Heat on low until foam forms, do not boil."},
   {"order": 4, "description": "Pour half into cup, heat remaining until foam returns."},
   {"order": 5, "description": "Pour remaining coffee and enjoy."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd',
 'approved',
 10,
 23
);

-- Recipe 3: Caesar Salad (Pending)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-3333-4444-5555-666666666666',
 'Classic Caesar Salad',
 'Crispy romaine lettuce with homemade Caesar dressing',
 'd4e5f6a7-b8c9-0123-def1-234567890123',
 'cat-2222-3333-4444-555555555555',
 '[
   {"name": "Romaine lettuce", "amount": "1 large head"},
   {"name": "Parmesan cheese", "amount": "1/2 cup grated"},
   {"name": "Croutons", "amount": "1 cup"},
   {"name": "Caesar dressing", "amount": "1/2 cup"},
   {"name": "Lemon", "amount": "1"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Wash and chop romaine lettuce into bite-sized pieces."},
   {"order": 2, "description": "Place lettuce in a large bowl."},
   {"order": 3, "description": "Add Caesar dressing and toss well."},
   {"order": 4, "description": "Top with Parmesan and croutons."},
   {"order": 5, "description": "Serve immediately with lemon wedges."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1546793665-c74683f339c1',
 'pending',
 15,
 0
);

-- Recipe 4: Pancakes (Approved)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-4444-5555-6666-777777777777',
 'Fluffy Pancakes',
 'Light and fluffy pancakes perfect for breakfast',
 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
 'cat-3333-4444-5555-666666666666',
 '[
   {"name": "All-purpose flour", "amount": "1.5 cups"},
   {"name": "Baking powder", "amount": "2 tsp"},
   {"name": "Sugar", "amount": "2 tbsp"},
   {"name": "Salt", "amount": "1/2 tsp"},
   {"name": "Milk", "amount": "1.25 cups"},
   {"name": "Egg", "amount": "1 large"},
   {"name": "Butter", "amount": "3 tbsp melted"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Mix flour, baking powder, sugar, and salt in a bowl."},
   {"order": 2, "description": "Whisk milk, egg, and melted butter in another bowl."},
   {"order": 3, "description": "Pour wet ingredients into dry and mix until just combined."},
   {"order": 4, "description": "Heat griddle and pour 1/4 cup batter for each pancake."},
   {"order": 5, "description": "Cook until bubbles form, flip and cook until golden."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38',
 'approved',
 20,
 31
);

-- Recipe 5: Tomato Soup (Approved)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-5555-6666-7777-888888888888',
 'Creamy Tomato Soup',
 'Smooth and comforting homemade tomato soup',
 'c3d4e5f6-a7b8-9012-cdef-123456789012',
 'cat-6666-7777-8888-999999999999',
 '[
   {"name": "Canned tomatoes", "amount": "28 oz"},
   {"name": "Onion", "amount": "1 medium, diced"},
   {"name": "Garlic", "amount": "3 cloves, minced"},
   {"name": "Vegetable broth", "amount": "2 cups"},
   {"name": "Heavy cream", "amount": "1/2 cup"},
   {"name": "Olive oil", "amount": "2 tbsp"},
   {"name": "Basil", "amount": "1/4 cup fresh"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Heat olive oil and sauté onion until soft."},
   {"order": 2, "description": "Add garlic and cook for 1 minute."},
   {"order": 3, "description": "Add tomatoes and broth, simmer for 20 minutes."},
   {"order": 4, "description": "Blend until smooth using immersion blender."},
   {"order": 5, "description": "Stir in cream and basil, season to taste."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1547592166-23ac45744acd',
 'approved',
 30,
 19
);

-- Recipe 6: Hummus (Pending)
INSERT INTO recipes (recipe_id, title, description, author_id, category_id, ingredients, steps, image, status, prep_time, likes) VALUES
('rec-6666-7777-8888-999999999999',
 'Classic Hummus',
 'Creamy chickpea dip with tahini and lemon',
 'd4e5f6a7-b8c9-0123-def1-234567890123',
 'cat-5555-6666-7777-888888888888',
 '[
   {"name": "Chickpeas", "amount": "1 can (15 oz)"},
   {"name": "Tahini", "amount": "1/4 cup"},
   {"name": "Lemon juice", "amount": "3 tbsp"},
   {"name": "Garlic", "amount": "2 cloves"},
   {"name": "Olive oil", "amount": "2 tbsp"},
   {"name": "Cumin", "amount": "1/2 tsp"}
 ]'::jsonb,
 '[
   {"order": 1, "description": "Drain chickpeas and reserve liquid."},
   {"order": 2, "description": "Add chickpeas, tahini, lemon juice, garlic to food processor."},
   {"order": 3, "description": "Blend until smooth, adding reserved liquid if needed."},
   {"order": 4, "description": "Season with cumin, salt, and pepper."},
   {"order": 5, "description": "Drizzle with olive oil and serve."}
 ]'::jsonb,
 'https://images.unsplash.com/photo-1571058039983-0aa9e6f9f357',
 'pending',
 10,
 0
);

-- =====================================================
-- FAVORITES
-- =====================================================

-- User favorites
INSERT INTO favorites (user_id, recipe_id) VALUES
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'rec-2222-3333-4444-555555555555'), -- John favorites Turkish Coffee
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'rec-5555-6666-7777-888888888888'), -- John favorites Tomato Soup
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'rec-1111-2222-3333-444444444444'), -- Sarah favorites Chocolate Cake
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'rec-4444-5555-6666-777777777777'), -- Sarah favorites Pancakes
('d4e5f6a7-b8c9-0123-def1-234567890123', 'rec-1111-2222-3333-444444444444'); -- Michael favorites Chocolate Cake

-- =====================================================
-- NOTES
-- =====================================================

-- Important: The password hashes above are placeholders.
-- In production, use a proper bcrypt library to hash passwords:
-- Node.js: const bcrypt = require('bcrypt');
--          const hash = await bcrypt.hash('password', 10);
-- Python:  from bcrypt import hashpw, gensalt
--          hash = hashpw(b'password', gensalt())
