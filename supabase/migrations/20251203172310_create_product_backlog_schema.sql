/*
  # Create Product Backlog Schema

  1. New Tables
    - `phases`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `name` (text) - Phase name
      - `order` (integer) - Display order
      - `description` (text, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `backlog_items`
      - `id` (uuid, primary key)
      - `phase_id` (uuid, foreign key to phases)
      - `project_id` (uuid, foreign key to projects)
      - `item_number` (integer) - Task number
      - `process_name` (text) - Name of the process
      - `old_app_status` (boolean) - Whether it existed in old app
      - `new_app_status` (text) - Status in new app: DONE, PARTIAL, MISSING, ON_CHECK
      - `status` (text) - Overall status: DONE, PARTIAL, MISSING, ON_CHECK, SKIPPED
      - `notes` (text, nullable) - Additional notes
      - `priority` (text) - Priority: HIGH, MEDIUM, LOW
      - `assigned_to` (uuid, nullable, foreign key to auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their project backlogs
*/

-- Create phases table
CREATE TABLE IF NOT EXISTS phases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  "order" integer NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create backlog_items table
CREATE TABLE IF NOT EXISTS backlog_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id uuid REFERENCES phases(id) ON DELETE CASCADE NOT NULL,
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  item_number integer NOT NULL,
  process_name text NOT NULL,
  old_app_status boolean DEFAULT false,
  new_app_status text DEFAULT 'MISSING',
  status text DEFAULT 'MISSING',
  notes text DEFAULT '',
  priority text DEFAULT 'MEDIUM',
  assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_new_app_status CHECK (new_app_status IN ('DONE', 'PARTIAL', 'MISSING', 'ON_CHECK')),
  CONSTRAINT valid_status CHECK (status IN ('DONE', 'PARTIAL', 'MISSING', 'ON_CHECK', 'SKIPPED')),
  CONSTRAINT valid_priority CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW'))
);

-- Enable RLS
ALTER TABLE phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE backlog_items ENABLE ROW LEVEL SECURITY;

-- Policies for phases table
CREATE POLICY "Users can view phases of their projects"
  ON phases FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = phases.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert phases to their projects"
  ON phases FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = phases.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update phases of their projects"
  ON phases FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = phases.project_id
      AND projects.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = phases.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete phases of their projects"
  ON phases FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = phases.project_id
      AND projects.owner_id = auth.uid()
    )
  );

-- Policies for backlog_items table
CREATE POLICY "Users can view backlog items of their projects"
  ON backlog_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = backlog_items.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert backlog items to their projects"
  ON backlog_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = backlog_items.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update backlog items of their projects"
  ON backlog_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = backlog_items.project_id
      AND projects.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = backlog_items.project_id
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete backlog items of their projects"
  ON backlog_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = backlog_items.project_id
      AND projects.owner_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_phases_project_id ON phases(project_id);
CREATE INDEX IF NOT EXISTS idx_phases_order ON phases("order");
CREATE INDEX IF NOT EXISTS idx_backlog_items_phase_id ON backlog_items(phase_id);
CREATE INDEX IF NOT EXISTS idx_backlog_items_project_id ON backlog_items(project_id);
CREATE INDEX IF NOT EXISTS idx_backlog_items_status ON backlog_items(status);
CREATE INDEX IF NOT EXISTS idx_backlog_items_assigned_to ON backlog_items(assigned_to);