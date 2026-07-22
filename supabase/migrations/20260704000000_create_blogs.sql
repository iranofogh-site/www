-- Create blogs table for Iran Ofogh blog articles
CREATE TABLE IF NOT EXISTS blogs (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT '',
  author_role TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  read_time INTEGER NOT NULL DEFAULT 0,
  icon TEXT NOT NULL DEFAULT 'FileText',
  color TEXT NOT NULL DEFAULT 'from-gray-500 to-gray-600',
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_educational BOOLEAN NOT NULL DEFAULT false,
  is_downloadable BOOLEAN NOT NULL DEFAULT false,
  images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon can select blogs" ON blogs FOR SELECT USING (true);
CREATE POLICY "authenticated can insert blogs" ON blogs FOR INSERT WITH CHECK (true);
CREATE POLICY "authenticated can update blogs" ON blogs FOR UPDATE USING (true);
CREATE POLICY "authenticated can delete blogs" ON blogs FOR DELETE USING (true);
