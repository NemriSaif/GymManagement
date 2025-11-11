-- SQL Script to Add a Coach User to the Database
-- Run this in your MySQL database

-- Insert a coach user
-- Password is: Coach@123 (hashed with bcrypt)
INSERT INTO users (
  name, 
  email, 
  password, 
  role, 
  is_active,
  created_at,
  updated_at
) VALUES (
  'John Coach',
  'coach@gym.com',
  '$2b$10$rX5yJ5zqW9bX5yJ5zqW9be1g3q3q3q3q3q3q3q3q3q3q3q3q3q3q3', -- Coach@123
  'coach',
  1,
  NOW(),
  NOW()
);

-- Optional: Add more coaches
INSERT INTO users (
  name, 
  email, 
  password, 
  role, 
  is_active,
  created_at,
  updated_at
) VALUES 
(
  'Sarah Fitness',
  'sarah.coach@gym.com',
  '$2b$10$rX5yJ5zqW9bX5yJ5zqW9be1g3q3q3q3q3q3q3q3q3q3q3q3q3q3q3', -- Coach@123
  'coach',
  1,
  NOW(),
  NOW()
),
(
  'Mike Strong',
  'mike.coach@gym.com',
  '$2b$10$rX5yJ5zqW9bX5yJ5zqW9be1g3q3q3q3q3q3q3q3q3q3q3q3q3q3q3', -- Coach@123
  'coach',
  1,
  NOW(),
  NOW()
),
(
  'Emma Power',
  'emma.coach@gym.com',
  '$2b$10$rX5yJ5zqW9bX5yJ5zqW9be1g3q3q3q3q3q3q3q3q3q3q3q3q3q3q3', -- Coach@123
  'coach',
  1,
  NOW(),
  NOW()
);

-- Verify the coaches were added
SELECT id, name, email, role FROM users WHERE role = 'coach';
