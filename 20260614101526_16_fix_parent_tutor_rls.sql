-- Create a function to set the first user as admin
-- This should be called after the first user registers
CREATE OR REPLACE FUNCTION promote_first_user_to_admin()
RETURNS void AS $$
DECLARE
  v_user_count INTEGER;
  v_first_user_id UUID;
  v_admin_role_id UUID;
BEGIN
  -- Count existing users
  SELECT COUNT(*) INTO v_user_count FROM users;
  
  -- Only promote if this is the first user
  IF v_user_count = 1 THEN
    -- Get first user id
    SELECT id INTO v_first_user_id FROM users LIMIT 1;
    
    -- Get admin role id
    SELECT id INTO v_admin_role_id FROM roles WHERE name = 'admin' LIMIT 1;
    
    -- Update the user's role to admin
    IF v_first_user_id IS NOT NULL AND v_admin_role_id IS NOT NULL THEN
      UPDATE users SET role_id = v_admin_role_id WHERE id = v_first_user_id;
      
      -- Create a parent profile for admin if not exists
      INSERT INTO parents (id, total_children)
      VALUES (v_first_user_id, 0)
      ON CONFLICT (id) DO NOTHING;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Modify the signup trigger to auto-promote first user
CREATE OR REPLACE FUNCTION handle_new_user_signup()
RETURNS TRIGGER AS $$
DECLARE
  v_role_id UUID;
  v_full_name TEXT;
  v_role_name TEXT;
  v_phone TEXT;
  v_user_count INTEGER;
BEGIN
  -- Get full_name from raw_user_meta_data
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  
  -- Get role from metadata (default to 'parent')
  v_role_name := COALESCE(NEW.raw_user_meta_data->>'role', 'parent');
  
  -- Get phone from metadata
  v_phone := NEW.raw_user_meta_data->>'phone';
  
  -- Count existing users to check if this is the first user
  SELECT COUNT(*) INTO v_user_count FROM users;
  
  -- If this is the first user, make them admin
  IF v_user_count = 0 THEN
    v_role_name := 'admin';
  END IF;
  
  -- Get the role id
  SELECT id INTO v_role_id FROM roles WHERE name = v_role_name LIMIT 1;
  
  -- If role not found, default to parent
  IF v_role_id IS NULL THEN
    SELECT id INTO v_role_id FROM roles WHERE name = 'parent' LIMIT 1;
    v_role_name := 'parent';
  END IF;
  
  -- Insert into public.users table
  INSERT INTO public.users (id, role_id, email, full_name, phone, is_active, email_verified)
  VALUES (
    NEW.id,
    v_role_id,
    NEW.email,
    v_full_name,
    v_phone,
    true,
    NEW.email_confirmed_at IS NOT NULL
  );
  
  -- Create role-specific profile
  IF v_role_name = 'parent' OR v_role_name = 'admin' THEN
    INSERT INTO public.parents (id, total_children)
    VALUES (NEW.id, 0);
  ELSIF v_role_name = 'tutor' THEN
    INSERT INTO public.tutors (
      id, 
      is_verified, 
      is_active, 
      hourly_rate, 
      pending_balance, 
      available_balance, 
      total_earnings
    )
    VALUES (NEW.id, false, true, 0, 0, 0, 0);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;