-- System Settings table
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(255) NOT NULL UNIQUE,
  value TEXT,
  description TEXT,
  type VARCHAR(50) DEFAULT 'string',
  is_public BOOLEAN DEFAULT FALSE,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- File Uploads table
CREATE TABLE file_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INTEGER NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;

-- RLS for system_settings
CREATE POLICY "system_settings_select_all" ON system_settings FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "system_settings_insert_admin" ON system_settings FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "system_settings_update_admin" ON system_settings FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for file_uploads
CREATE POLICY "file_uploads_select_own_or_admin" ON file_uploads FOR SELECT
  TO authenticated USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "file_uploads_insert_own" ON file_uploads FOR INSERT
  TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "file_uploads_delete_own_or_admin" ON file_uploads FOR DELETE
  TO authenticated USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- Create indexes
CREATE INDEX idx_file_uploads_user_id ON file_uploads(user_id);
CREATE INDEX idx_system_settings_key ON system_settings(key);

-- Insert default settings
INSERT INTO system_settings (key, value, description, type, is_public) VALUES
('site_name', 'TutorMaster', 'Nama website', 'string', true),
('site_tagline', 'Platform Tutoring Terpercaya', 'Tagline website', 'string', true),
('contact_email', 'info@tutormaster.com', 'Email kontak', 'string', true),
('contact_phone', '+62 21 12345678', 'Nomor telepon', 'string', true),
('session_duration', '60', 'Durasi sesi dalam menit', 'number', false),
('payment_verification_days', '3', 'Batas waktu verifikasi pembayaran (hari)', 'number', false),
('withdrawal_min_amount', '100000', 'Minimum penarikan dana', 'number', false),
('earning_release_days', '7', 'Hari untuk earnings tersedia', 'number', false),
('max_file_size', '5242880', 'Ukuran maksimal file (bytes) - 5MB', 'number', false),
('allowed_file_types', 'jpg,jpeg,png,pdf', 'Tipe file yang diizinkan', 'string', false);