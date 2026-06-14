-- Fix parents policies (no recursion)
DROP POLICY IF EXISTS parents_select_own_or_admin ON parents;
DROP POLICY IF EXISTS parents_insert_own_or_admin ON parents;
DROP POLICY IF EXISTS parents_update_own_or_admin ON parents;
DROP POLICY IF EXISTS parents_service_all ON parents;

-- Parents can see their own record
CREATE POLICY "parents_select_own" ON parents FOR SELECT
  TO authenticated USING (auth.uid() = id);

-- Parents can update their own record
CREATE POLICY "parents_update_own" ON parents FOR UPDATE
  TO authenticated USING (auth.uid() = id);

-- Allow service role for trigger
CREATE POLICY "parents_insert_service" ON parents FOR INSERT
  TO service_role WITH CHECK (true);

-- Allow anon/initial insert
CREATE POLICY "parents_insert_initial" ON parents FOR INSERT
  TO anon WITH CHECK (true);

-- Fix tutors policies
DROP POLICY IF EXISTS tutors_select_all ON tutors;
DROP POLICY IF EXISTS tutors_insert_own_or_admin ON tutors;
DROP POLICY IF EXISTS tutors_update_own_or_admin ON tutors;
DROP POLICY IF EXISTS tutors_service_all ON tutors;

-- Tutors visible to all authenticated users
CREATE POLICY "tutors_select_all" ON tutors FOR SELECT
  TO authenticated USING (true);

-- Tutor can update own record
CREATE POLICY "tutors_update_own" ON tutors FOR UPDATE
  TO authenticated USING (auth.uid() = id);

-- Allow service role for trigger
CREATE POLICY "tutors_insert_service" ON tutors FOR INSERT
  TO service_role WITH CHECK (true);

-- Allow anon for trigger-initiated insert
CREATE POLICY "tutors_insert_initial" ON tutors FOR INSERT
  TO anon WITH CHECK (true);