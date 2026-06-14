-- Enable Supabase Auth triggers
-- Create a function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user_signup()
RETURNS TRIGGER AS $$
DECLARE
  v_role_id UUID;
  v_full_name TEXT;
BEGIN
  -- Get full_name from raw_user_meta_data
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  
  -- Get the 'parent' role as default (most common for self-registration)
  -- Later can be updated by admin if needed
  SELECT id INTO v_role_id FROM roles WHERE name = 'parent' LIMIT 1;
  
  -- Insert into public.users table
  INSERT INTO public.users (id, role_id, email, full_name, is_active, email_verified)
  VALUES (
    NEW.id,
    v_role_id,
    NEW.email,
    v_full_name,
    true,
    NEW.email_confirmed_at IS NOT NULL
  );
  
  -- Also create parent profile
  INSERT INTO public.parents (id, total_children)
  VALUES (NEW.id, 0);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user_signup();

-- Create a function to update user on confirmation
CREATE OR REPLACE FUNCTION handle_user_confirmation()
RETURNS TRIGGER AS $$
BEGIN
  -- Update email_verified when email is confirmed
  UPDATE public.users 
  SET email_verified = true
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW 
  WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_user_confirmation();