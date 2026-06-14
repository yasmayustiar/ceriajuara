-- Function to update tutor balance
CREATE OR REPLACE FUNCTION update_tutor_balance(p_tutor_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE tutors
  SET 
    pending_balance = COALESCE((
      SELECT SUM(amount) FROM tutor_earnings 
      WHERE tutor_id = p_tutor_id AND status = 'pending'
    ), 0),
    available_balance = COALESCE((
      SELECT SUM(amount) FROM tutor_earnings 
      WHERE tutor_id = p_tutor_id AND status = 'available'
    ), 0),
    total_earnings = COALESCE((
      SELECT SUM(amount) FROM tutor_earnings 
      WHERE tutor_id = p_tutor_id
    ), 0)
  WHERE id = p_tutor_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update parent children count
CREATE OR REPLACE FUNCTION update_parent_children_count(p_parent_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE parents
  SET total_children = (
    SELECT COUNT(*) FROM students WHERE parent_id = p_parent_id AND is_active = true
  )
  WHERE id = p_parent_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create sample packages
INSERT INTO packages (name, description, subject_id, total_sessions, duration_minutes, price, valid_days, features)
SELECT 'Paket Reguler', 'Paket standar untuk 8 sesi les privat', s.id, 8, 60, 800000, 90, '["Laporan Mingguan", "Materi Terstruktur", "Konsultasi Gratis"]'::jsonb
FROM subjects s WHERE s.name = 'Mathematics'
AND NOT EXISTS (SELECT 1 FROM packages WHERE name = 'Paket Reguler');

INSERT INTO packages (name, description, subject_id, total_sessions, duration_minutes, price, valid_days, features)
SELECT 'Paket Premium', 'Paket lengkap untuk 16 sesi les privat dengan bonus konsultasi', s.id, 16, 60, 1500000, 120, '["Laporan Mingguan", "Materi Terstruktur", "Konsultasi Gratis", "Free Trial", "Modul Digital"]'::jsonb
FROM subjects s WHERE s.name = 'English'
AND NOT EXISTS (SELECT 1 FROM packages WHERE name = 'Paket Premium');

INSERT INTO packages (name, description, subject_id, total_sessions, duration_minutes, price, valid_days, features)
SELECT 'Paket Intensive', 'Paket intensif untuk 24 sesi', s.id, 24, 90, 2500000, 180, '["Laporan Harian", "Materi Terstruktur", "Konsultasi Unlimited", "Private Group"]'::jsonb
FROM subjects s WHERE s.name = 'Science'
AND NOT EXISTS (SELECT 1 FROM packages WHERE name = 'Paket Intensive');