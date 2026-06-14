-- Update the signup function to also save phone number
CREATE OR REPLACE FUNCTION handle_new_user_signup()
RETURNS TRIGGER AS $$
DECLARE
  v_role_id UUID;
  v_full_name TEXT;
  v_role_name TEXT;
  v_phone TEXT;
BEGIN
  -- Get full_name from raw_user_meta_data
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  
  -- Get role from metadata (default to 'parent')
  v_role_name := COALESCE(NEW.raw_user_meta_data->>'role', 'parent');
  
  -- Get phone from metadata
  v_phone := NEW.raw_user_meta_data->>'phone';
  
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
  IF v_role_name = 'parent' THEN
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