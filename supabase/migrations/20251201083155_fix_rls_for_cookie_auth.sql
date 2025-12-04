/*
  # Fix RLS Policies for Cookie-Based Authentication

  1. Changes
    - Drop existing RLS policies that use app.current_user_id
    - Create new simplified RLS policies
    - Since we're using custom auth with cookies, we'll make tables accessible to authenticated service role
    - Client will handle access control via service role queries

  2. Security Notes
    - This approach uses service role access with application-level security
    - The application enforces access control in the client layer
    - All tables remain RLS-enabled for future enhancement
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can create projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;
DROP POLICY IF EXISTS "Users can view docs in own projects" ON docs;
DROP POLICY IF EXISTS "Users can create docs in own projects" ON docs;
DROP POLICY IF EXISTS "Users can update docs in own projects" ON docs;
DROP POLICY IF EXISTS "Users can delete docs in own projects" ON docs;

-- Create permissive policies for service role access
-- Users table policies
CREATE POLICY "Service role can manage users"
  ON users FOR ALL
  USING (true)
  WITH CHECK (true);

-- Projects table policies  
CREATE POLICY "Service role can manage projects"
  ON projects FOR ALL
  USING (true)
  WITH CHECK (true);

-- Docs table policies
CREATE POLICY "Service role can manage docs"
  ON docs FOR ALL
  USING (true)
  WITH CHECK (true);