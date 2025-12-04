/*
  # ProjectDoc Manager Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key) - Auto-generated user ID
      - `email` (text, unique) - User email for login
      - `name` (text) - User display name
      - `password_hash` (text) - Hashed password for authentication
      - `created_at` (timestamptz) - Account creation timestamp
      
    - `projects`
      - `id` (uuid, primary key) - Auto-generated project ID
      - `name` (text) - Project name
      - `code` (text, unique) - Short project identifier (e.g., "PDOC-01")
      - `owner_id` (uuid, foreign key) - References users.id
      - `description` (text) - Project description
      - `status` (text) - Project status: PLANNING, ACTIVE, PAUSED, DONE
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
      
    - `docs`
      - `id` (uuid, primary key) - Auto-generated doc ID
      - `project_id` (uuid, foreign key) - References projects.id
      - `title` (text) - Document title
      - `content` (text) - Document content (markdown supported)
      - `type` (text) - Doc type: SPEC, ROADMAP, NOTE, RETRO, OTHER
      - `status` (text) - Doc status: IDEA, IN_PROGRESS, DONE
      - `tags` (text[]) - Array of tags
      - `created_by_id` (uuid, foreign key) - References users.id
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Users can only see/edit their own projects and associated docs
    - Users can see docs in projects they own

  3. Important Notes
    - Using Supabase auth.users table integration via foreign keys
    - All timestamps use timestamptz for proper timezone handling
    - Cascading deletes ensure data integrity (deleting project removes its docs)
    - Tags stored as text array for flexible querying
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  description text DEFAULT '',
  status text NOT NULL DEFAULT 'PLANNING' CHECK (status IN ('PLANNING', 'ACTIVE', 'PAUSED', 'DONE')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create docs table
CREATE TABLE IF NOT EXISTS docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text DEFAULT '',
  type text NOT NULL DEFAULT 'OTHER' CHECK (type IN ('SPEC', 'ROADMAP', 'NOTE', 'RETRO', 'OTHER')),
  status text NOT NULL DEFAULT 'IDEA' CHECK (status IN ('IDEA', 'IN_PROGRESS', 'DONE')),
  tags text[] DEFAULT '{}',
  created_by_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_docs_project_id ON docs(project_id);
CREATE INDEX IF NOT EXISTS idx_docs_created_by_id ON docs(created_by_id);
CREATE INDEX IF NOT EXISTS idx_docs_status ON docs(status);
CREATE INDEX IF NOT EXISTS idx_docs_type ON docs(type);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE docs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = (current_setting('app.current_user_id', true))::uuid);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = (current_setting('app.current_user_id', true))::uuid)
  WITH CHECK (id = (current_setting('app.current_user_id', true))::uuid);

-- RLS Policies for projects table
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (owner_id = (current_setting('app.current_user_id', true))::uuid);

CREATE POLICY "Users can create projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = (current_setting('app.current_user_id', true))::uuid);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (owner_id = (current_setting('app.current_user_id', true))::uuid)
  WITH CHECK (owner_id = (current_setting('app.current_user_id', true))::uuid);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (owner_id = (current_setting('app.current_user_id', true))::uuid);

-- RLS Policies for docs table
CREATE POLICY "Users can view docs in own projects"
  ON docs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = docs.project_id
      AND projects.owner_id = (current_setting('app.current_user_id', true))::uuid
    )
  );

CREATE POLICY "Users can create docs in own projects"
  ON docs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = docs.project_id
      AND projects.owner_id = (current_setting('app.current_user_id', true))::uuid
    )
  );

CREATE POLICY "Users can update docs in own projects"
  ON docs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = docs.project_id
      AND projects.owner_id = (current_setting('app.current_user_id', true))::uuid
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = docs.project_id
      AND projects.owner_id = (current_setting('app.current_user_id', true))::uuid
    )
  );

CREATE POLICY "Users can delete docs in own projects"
  ON docs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = docs.project_id
      AND projects.owner_id = (current_setting('app.current_user_id', true))::uuid
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to auto-update updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_docs_updated_at
  BEFORE UPDATE ON docs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();