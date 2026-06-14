-- CMS Sections table
CREATE TABLE cms_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  type VARCHAR(50) NOT NULL,
  content JSONB DEFAULT '{}',
  styles JSONB DEFAULT '{}',
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CMS Media table
CREATE TABLE cms_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  file_size INTEGER,
  alt_text VARCHAR(255),
  section_id UUID REFERENCES cms_sections(id) ON DELETE SET NULL,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CMS Pages table
CREATE TABLE cms_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  sections UUID[] DEFAULT '{}',
  seo_title VARCHAR(255),
  seo_description TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE cms_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_pages ENABLE ROW LEVEL SECURITY;

-- RLS for cms_sections
CREATE POLICY "cms_sections_select_all" ON cms_sections FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "cms_sections_insert_admin" ON cms_sections FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "cms_sections_update_admin" ON cms_sections FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "cms_sections_delete_admin" ON cms_sections FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for cms_media
CREATE POLICY "cms_media_select_all" ON cms_media FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "cms_media_insert_admin" ON cms_media FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "cms_media_delete_admin" ON cms_media FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- RLS for cms_pages
CREATE POLICY "cms_pages_select_all" ON cms_pages FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "cms_pages_insert_admin" ON cms_pages FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "cms_pages_update_admin" ON cms_pages FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

CREATE POLICY "cms_pages_delete_admin" ON cms_pages FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id = (SELECT id FROM roles WHERE name = 'admin'))
  );

-- Create indexes
CREATE INDEX idx_cms_sections_slug ON cms_sections(slug);
CREATE INDEX idx_cms_sections_order ON cms_sections(order_index);
CREATE INDEX idx_cms_pages_slug ON cms_pages(slug);

-- Insert default CMS sections
INSERT INTO cms_sections (name, slug, type, content, order_index) VALUES
('Hero Section', 'hero', 'hero', '{"title": "Temukan Tutor Terbaik untuk Anak Anda", "subtitle": "Platform tutoring terpercaya dengan tutor berpengalaman dan kurikulum terstruktur", "button_text": "Mulai Sekarang", "button_url": "/register"}', 1),
('Features', 'features', 'features', '{"title": "Mengapa Memilih Kami?", "items": [{"icon": "book-open", "title": "Tutor Berpengalaman", "description": "Semua tutor tersertifikasi dan berpengalaman"}, {"icon": "calendar", "title": "Jadwal Fleksibel", "description": "Sesuaikan jadwal dengan kebutuhan Anda"}, {"icon": "chart", "title": "Laporan Progres", "description": "Pantau perkembangan anak secara real-time"}, {"icon": "shield", "title": "Aman & Terpercaya", "description": "Sistem keamanan terjamin"}]}', 2),
('Stats', 'stats', 'stats', '{"items": [{"value": "500+", "label": "Tutor Aktif"}, {"value": "5000+", "label": "Siswa"}, {"value": "10000+", "label": "Sesi Selesai"}, {"value": "98%", "label": "Kepuasan"}]}', 3),
('CTA', 'cta', 'cta', '{"title": "Siap Memulai Perjalanan Belajar?", "subtitle": "Daftar sekarang dan dapatkan konsultasi gratis", "button_text": "Daftar Gratis", "button_url": "/register"}', 4);

-- Insert default page
INSERT INTO cms_pages (title, slug, sections, is_published) VALUES
('Homepage', 'homepage', ARRAY[(SELECT id FROM cms_sections WHERE slug = 'hero'), (SELECT id FROM cms_sections WHERE slug = 'features'), (SELECT id FROM cms_sections WHERE slug = 'stats'), (SELECT id FROM cms_sections WHERE slug = 'cta')], true);