-- Create demo data for testing
-- Note: You need to sign up first through the app, then we'll promote that user to admin

-- Create sample subjects if not exists
INSERT INTO subjects (name, description, icon, color) VALUES
('Matematika', 'Pelajaran matematika dasar hingga lanjutan', 'calculator', '#3B82F6'),
('Bahasa Inggris', 'English language lessons', 'book', '#10B981'),
('IPA', 'Ilmu Pengetahuan Alam', 'flask', '#8B5CF6'),
('Bahasa Indonesia', 'Pelajaran bahasa Indonesia', 'book', '#EF4444'),
('Fisika', 'Pelajaran fisika', 'atom', '#F59E0B'),
('Kimia', 'Pelajaran kimia', 'flask', '#EC4899')
ON CONFLICT (name) DO NOTHING;

-- Create sample packages
INSERT INTO packages (name, description, total_sessions, duration_minutes, price, valid_days, features)
VALUES 
('Paket Basic', 'Paket dasar untuk mulai belajar', 4, 60, 400000, 30, '["Laporan Progres", "Materi Dasar"]'::jsonb),
('Paket Reguler', 'Paket standar 8 sesi les privat', 8, 60, 750000, 60, '["Laporan Mingguan", "Materi Terstruktur", "Konsultasi"]'::jsonb),
('Paket Premium', 'Paket lengkap 16 sesi dengan bonus', 16, 60, 1400000, 90, '["Laporan Harian", "Materi Lengkap", "Konsultasi Unlimited", "Modul Digital"]'::jsonb),
('Paket Intensive', 'Paket intensif untuk persiapan ujian', 24, 90, 2500000, 120, '["Laporan Real-time", "Private Group", "Try Out", "Konsultasi 24/7"]'::jsonb)
ON CONFLICT DO NOTHING;

-- Create system settings
INSERT INTO system_settings (key, value, description, type, is_public)
VALUES 
('default_hourly_rate', '100000', 'Tarif per jam default untuk tutor baru', 'number', false),
('withdrawal_min_amount', '100000', 'Minimum penarikan dana', 'number', false),
('earning_release_days', '7', 'Hari untuk earnings tersedia setelah sesi selesai', 'number', false)
ON CONFLICT (key) DO NOTHING;