-- Fix products.id type from UUID to TEXT
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_pkey;
ALTER TABLE products ALTER COLUMN id DROP DEFAULT;
ALTER TABLE products ALTER COLUMN id TYPE TEXT;
ALTER TABLE products ADD PRIMARY KEY (id);

-- Add slug unique constraint if missing
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_key ON products (slug);
