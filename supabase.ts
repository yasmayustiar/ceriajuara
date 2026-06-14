-- Drop restrictive policies
DROP POLICY IF EXISTS users_select_own ON users;
DROP POLICY IF EXISTS users_update_own ON users;

-- Create a function to check admin status without recursion
-- This uses raw auth data instead of querying the users table
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
DECLARE
  v_user_id UUID;
  v_role_name TEXT;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Get role name directly from roles table based on user's role_id
  SELECT r.name INTO v_role_name
  FROM users u
  JOIN roles r ON u.role_id = r.id
  WHERE u.id = v_user_id;
  
  RETURN v_role_name = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Now create policies using this function
CREATE POLICY "users_select_own_or_admin_check" ON users FOR SELECT
  TO authenticated USING (auth.uid() = id OR is_admin());

CREATE POLICY "users_update_own_or_admin_check" ON users FOR UPDATE
  TO authenticated USING (auth.uid() = id OR is_admin());

-- Fix parents select policy
DROP POLICY IF EXISTS parents_select_own ON parents;

CREATE POLICY "parents_select_own_or_admin" ON parents FOR SELECT
  TO authenticated USING (auth.uid() = id OR is_admin());

-- Fix tutors select - keep visible to all
-- But allow admin to update any tutor
DROP POLICY IF EXISTS tutors_update_own ON tutors;

CREATE POLICY "tutors_update_own_or_admin" ON tutors FOR UPDATE
  TO authenticated USING (auth.uid() = id OR is_admin());