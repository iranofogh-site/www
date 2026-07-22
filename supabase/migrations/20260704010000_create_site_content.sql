-- Create site_content table for dynamic content management
CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon can select site_content" ON site_content FOR SELECT USING (true);
CREATE POLICY "authenticated can insert site_content" ON site_content FOR INSERT WITH CHECK (true);
CREATE POLICY "authenticated can update site_content" ON site_content FOR UPDATE USING (true);
CREATE POLICY "authenticated can delete site_content" ON site_content FOR DELETE USING (true);
