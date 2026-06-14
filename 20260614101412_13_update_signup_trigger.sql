-- Schedules table
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  student_package_id UUID REFERENCES student_packages(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  title VARCHAR(255),
  description TEXT,
  scheduled_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(50) DEFAULT 'scheduled',
  location VARCHAR(255),
  meeting_link TEXT,
  notes TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_schedule_status CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'rescheduled'))
);

-- Attendance table
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  check_in_selfie TEXT,
  check_out_selfie TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  notes TEXT,
  verified_by UUID REFERENCES users(id),
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_attendance_status CHECK (status IN ('pending', 'checked_in', 'checked_out', 'completed', 'absent'))
);

-- Lesson Reports table
CREATE TABLE lesson_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  material_covered TEXT NOT NULL,
  progress_notes TEXT NOT NULL,
  homework_assigned TEXT,
  next_session_plan TEXT,
  tutor_notes TEXT,
  difficulty_level VARCHAR(50) DEFAULT 'medium',
  student_engagement VARCHAR(50) DEFAULT 'good',
  status VARCHAR(50) DEFAULT 'draft',
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_report_status CHECK (status IN ('draft', 'submitted', 'reviewed'))
);

-- Reviews table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  reply TEXT,
  replied_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- RLS for schedules
CREATE POLICY "schedules_select_involved" ON schedules FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "schedules_insert_parent_or_admin" ON schedules FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "schedules_update_involved" ON schedules FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "schedules_delete_parent_or_admin" ON schedules FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for attendance
CREATE POLICY "attendance_select_involved" ON attendance FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "attendance_insert_tutor" ON attendance FOR INSERT
  TO authenticated WITH CHECK (
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "attendance_update_tutor_or_admin" ON attendance FOR UPDATE
  TO authenticated USING (
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for lesson_reports
CREATE POLICY "lesson_reports_select_involved" ON lesson_reports FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM students s JOIN parents p ON s.parent_id = p.id WHERE s.id = student_id AND p.id = auth.uid()) OR
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "lesson_reports_insert_tutor" ON lesson_reports FOR INSERT
  TO authenticated WITH CHECK (
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "lesson_reports_update_tutor" ON lesson_reports FOR UPDATE
  TO authenticated USING (
    tutor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for reviews
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "reviews_insert_parent" ON reviews FOR INSERT
  TO authenticated WITH CHECK (
    parent_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "reviews_update_parent" ON reviews FOR UPDATE
  TO authenticated USING (
    parent_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- Create indexes
CREATE INDEX idx_schedules_student_id ON schedules(student_id);
CREATE INDEX idx_schedules_tutor_id ON schedules(tutor_id);
CREATE INDEX idx_schedules_date ON schedules(scheduled_date);
CREATE INDEX idx_schedules_status ON schedules(status);
CREATE INDEX idx_attendance_schedule_id ON attendance(schedule_id);
CREATE INDEX idx_lesson_reports_schedule_id ON lesson_reports(schedule_id);
CREATE INDEX idx_reviews_tutor_id ON reviews(tutor_id);
CREATE INDEX idx_reviews_schedule_id ON reviews(schedule_id);