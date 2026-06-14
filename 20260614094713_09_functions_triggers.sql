-- Parents table (extends users for parent-specific data)
CREATE TABLE parents (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  occupation VARCHAR(255),
  company VARCHAR(255),
  relationship VARCHAR(100),
  total_children INTEGER DEFAULT 0,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students table
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  date_of_birth DATE,
  gender VARCHAR(20),
  school VARCHAR(255),
  grade VARCHAR(50),
  address TEXT,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  profile_image TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tutors table (extends users for tutor-specific data)
CREATE TABLE tutors (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  employee_id VARCHAR(50) UNIQUE,
  specialization TEXT[],
  education VARCHAR(255),
  experience_years INTEGER DEFAULT 0,
  hourly_rate DECIMAL(12,2) DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  total_sessions INTEGER DEFAULT 0,
  bio TEXT,
  certifications TEXT[],
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  available_days VARCHAR(50)[] DEFAULT ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  available_start_time TIME DEFAULT '09:00:00',
  available_end_time TIME DEFAULT '17:00:00',
  bank_name VARCHAR(255),
  bank_account_number VARCHAR(100),
  bank_account_name VARCHAR(255),
  pending_balance DECIMAL(12,2) DEFAULT 0,
  available_balance DECIMAL(12,2) DEFAULT 0,
  total_earnings DECIMAL(12,2) DEFAULT 0,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tutor Subjects (many-to-many relationship)
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tutor_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID REFERENCES tutors(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  proficiency_level VARCHAR(50) DEFAULT 'intermediate',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tutor_id, subject_id)
);

-- Enable RLS
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutors ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_subjects ENABLE ROW LEVEL SECURITY;

-- RLS for parents
CREATE POLICY "parents_select_own_or_admin" ON parents FOR SELECT
  TO authenticated USING (
    id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = auth.uid() AND r.name = 'admin')
  );

CREATE POLICY "parents_insert_own" ON parents FOR INSERT
  TO authenticated WITH CHECK (id = auth.uid() OR auth.uid() = created_by);

CREATE POLICY "parents_update_own_or_admin" ON parents FOR UPDATE
  TO authenticated USING (
    id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for students (without schedule reference for now)
CREATE POLICY "students_select_parent_or_admin" ON students FOR SELECT
  TO authenticated USING (
    parent_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "students_insert_parent" ON students FOR INSERT
  TO authenticated WITH CHECK (
    parent_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "students_update_parent_or_admin" ON students FOR UPDATE
  TO authenticated USING (
    parent_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "students_delete_parent_or_admin" ON students FOR DELETE
  TO authenticated USING (
    parent_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for tutors
CREATE POLICY "tutors_select_all" ON tutors FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "tutors_insert_admin" ON tutors FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "tutors_update_own_or_admin" ON tutors FOR UPDATE
  TO authenticated USING (
    id = auth.uid() OR 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for subjects
CREATE POLICY "subjects_select_all" ON subjects FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "subjects_insert_admin" ON subjects FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "subjects_update_admin" ON subjects FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for tutor_subjects
CREATE POLICY "tutor_subjects_select_all" ON tutor_subjects FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "tutor_subjects_insert_own" ON tutor_subjects FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM tutors WHERE id = tutor_id AND id = auth.uid()) OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "tutor_subjects_delete_own" ON tutor_subjects FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM tutors WHERE id = tutor_id AND id = auth.uid()) OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- Create indexes
CREATE INDEX idx_students_parent_id ON students(parent_id);
CREATE INDEX idx_students_is_active ON students(is_active);
CREATE INDEX idx_tutors_is_active ON tutors(is_active);
CREATE INDEX idx_tutors_rating ON tutors(rating DESC);
CREATE INDEX idx_tutor_subjects_tutor_id ON tutor_subjects(tutor_id);
CREATE INDEX idx_tutor_subjects_subject_id ON tutor_subjects(subject_id);

-- Insert default subjects
INSERT INTO subjects (name, description, icon, color) VALUES
('Mathematics', 'Math and logic subjects', 'calculator', 'blue'),
('English', 'English language and literature', 'book-open', 'green'),
('Science', 'Physics, Chemistry, Biology', 'flask', 'purple'),
('Indonesian', 'Indonesian language and literature', 'book', 'red'),
('Chinese', 'Chinese language', 'languages', 'orange'),
('Social Studies', 'History, Geography, Economics', 'globe', 'yellow');