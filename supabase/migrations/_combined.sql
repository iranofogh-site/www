-- ============================================
-- Migration: 20260701100000_create_products.sql
-- ============================================

-- Create products table for Iran Ofogh store
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL DEFAULT '',
  price_toman INTEGER NOT NULL,
  old_price_toman INTEGER,
  rating REAL NOT NULL DEFAULT 4.5,
  review_count INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  badge TEXT,
  short_desc TEXT NOT NULL DEFAULT '',
  features TEXT[] NOT NULL DEFAULT '{}',
  specs JSONB NOT NULL DEFAULT '[]',
  tags TEXT[] NOT NULL DEFAULT '{}',
  image TEXT,
  best_seller BOOLEAN NOT NULL DEFAULT false,
  is_new BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to read products (public read)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'anon can select products') THEN
    CREATE POLICY "anon can select products" ON products FOR SELECT USING (true);
  END IF;
END $$;

-- Allow authenticated (service role) to insert/update/delete
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'authenticated can insert products') THEN
    CREATE POLICY "authenticated can insert products" ON products FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'authenticated can update products') THEN
    CREATE POLICY "authenticated can update products" ON products FOR UPDATE USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'authenticated can delete products') THEN
    CREATE POLICY "authenticated can delete products" ON products FOR DELETE USING (true);
  END IF;
END $$;



-- ============================================
-- Migration: 20260701120000_fix_products_id_type.sql
-- ============================================

-- Fix products.id type from UUID to TEXT
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_pkey;
ALTER TABLE products ALTER COLUMN id DROP DEFAULT;
ALTER TABLE products ALTER COLUMN id TYPE TEXT;
ALTER TABLE products ADD PRIMARY KEY (id);

-- Add slug unique constraint if missing
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_key ON products (slug);



-- ============================================
-- Migration: 20260701130000_add_description.sql
-- ============================================

-- Add description column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';



-- ============================================
-- Migration: 20260701140000_add_cost_price.sql
-- ============================================

-- Add cost_price column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_price INTEGER;



-- ============================================
-- Migration: 20260703140000_add_flash_sale.sql
-- ============================================

-- Add flash sale flag to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS flash_sale BOOLEAN NOT NULL DEFAULT false;



-- ============================================
-- Migration: 20260704000000_create_blogs.sql
-- ============================================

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



-- ============================================
-- Migration: 20260704010000_create_site_content.sql
-- ============================================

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



-- ============================================
-- Migration: 20260704020000_create_orders.sql
-- ============================================

-- Create orders table for Iran Ofogh store orders
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_email TEXT NOT NULL DEFAULT '',
  shipping_address TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]',
  total INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT NOT NULL DEFAULT 'card',
  tracking_code TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon can select orders" ON orders FOR SELECT USING (true);
CREATE POLICY "authenticated can insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "authenticated can update orders" ON orders FOR UPDATE USING (true);
CREATE POLICY "authenticated can delete orders" ON orders FOR DELETE USING (true);



-- ============================================
-- Migration: 20260704100000_create_discounts.sql
-- ============================================

-- Create discounts table
CREATE TABLE IF NOT EXISTS public.discounts (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'percent',
  value INTEGER NOT NULL DEFAULT 0,
  min_purchase INTEGER NOT NULL DEFAULT 0,
  usage_limit INTEGER NOT NULL DEFAULT 0,
  used_count INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.discounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to discounts"
  ON public.discounts FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to manage discounts"
  ON public.discounts FOR ALL USING (auth.role() = 'authenticated');



-- ============================================
-- Migration: 20260704110000_create_shipping_methods.sql
-- ============================================

-- Create shipping_methods table
CREATE TABLE IF NOT EXISTS public.shipping_methods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cost INTEGER NOT NULL DEFAULT 0,
  free_threshold INTEGER NOT NULL DEFAULT 0,
  estimated_days TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.shipping_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to shipping_methods"
  ON public.shipping_methods FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to manage shipping_methods"
  ON public.shipping_methods FOR ALL USING (auth.role() = 'authenticated');



-- ============================================
-- Migration: 20260704120000_add_orders_columns.sql
-- ============================================

-- Add columns to orders table expected by the checkout/order APIs
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS postal_code TEXT,
  ADD COLUMN IF NOT EXISTS subtotal INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping INTEGER NOT NULL DEFAULT 0;



-- ============================================
-- Migration: 20260704130000_auto_updated_at.sql
-- ============================================

-- Automatically update the updated_at column on every UPDATE.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['products', 'blogs', 'orders', 'discounts', 'shipping_methods', 'site_content']
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_%1$s_updated_at ON %1$s;',
      t
    );
    EXECUTE format(
      'CREATE TRIGGER trg_%1$s_updated_at
         BEFORE UPDATE ON %1$s
         FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      t
    );
  END LOOP;
END $$;



-- ============================================
-- Migration: 20260705000000_create_stock_movements.sql
-- ============================================

-- Stock movement ledger for inventory tracking (دفترچه گردش کالا)
CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('in', 'out', 'return', 'waste', 'adjust')),
  quantity INTEGER NOT NULL DEFAULT 0,
  balance_after INTEGER NOT NULL DEFAULT 0,
  reference TEXT,
  note TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements (product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created ON stock_movements (created_at DESC);

ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'stock_movements'
      AND policyname = 'authenticated can manage stock_movements'
  ) THEN
    CREATE POLICY "authenticated can manage stock_movements"
      ON stock_movements FOR ALL
      USING (true) WITH CHECK (true);
  END IF;
END $$;



