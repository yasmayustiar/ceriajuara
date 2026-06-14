-- Drop existing policies that cause recursion
DROP POLICY IF EXISTS users_select_own_or_admin ON users;
DROP POLICY IF EXISTS users_update_own_or_admin ON users;
DROP POLICY IF EXISTS users_delete_admin ON users;
DROP POLICY IF EXISTS users_insert_own_or_admin ON users;
DROP POLICY IF EXISTS users_insert_service ON users;

-- Create new policies without self-referencing
-- Select: User can see their own record
CREATE POLICY "users_select_own" ON users FOR SELECT
  TO authenticated USING (auth.uid() = id);

-- Update: User can update their own record
CREATE POLICY "users_update_own" ON users FOR UPDATE
  TO authenticated USING (auth.uid() = id);

-- Insert: Allow the trigger (service role) only
CREATE POLICY "users_insert_service_only" ON users FOR INSERT
  TO service_role WITH CHECK (true);

-- Also allow anon for initial registration flow (trigger runs before this)
CREATE POLICY "users_insert_anon" ON users FOR INSERT
  TO anon WITH CHECK (true);