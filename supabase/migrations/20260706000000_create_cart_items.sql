-- ============================================
-- Migration: 20260706000000_create_cart_items.sql
-- ============================================

-- Create cart_items table for user shopping carts
CREATE TABLE IF NOT EXISTS cart_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Enable Row Level Security
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Users can read only their own cart
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cart_items' AND policyname = 'users can select own cart') THEN
    CREATE POLICY "users can select own cart" ON cart_items
      FOR SELECT USING (auth.uid()::text = user_id);
  END IF;
END $$;

-- Users can insert their own cart items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cart_items' AND policyname = 'users can insert own cart') THEN
    CREATE POLICY "users can insert own cart" ON cart_items
      FOR INSERT WITH CHECK (auth.uid()::text = user_id);
  END IF;
END $$;

-- Users can update their own cart items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cart_items' AND policyname = 'users can update own cart') THEN
    CREATE POLICY "users can update own cart" ON cart_items
      FOR UPDATE USING (auth.uid()::text = user_id);
  END IF;
END $$;

-- Users can delete their own cart items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cart_items' AND policyname = 'users can delete own cart') THEN
    CREATE POLICY "users can delete own cart" ON cart_items
      FOR DELETE USING (auth.uid()::text = user_id);
  END IF;
END $$;

-- Service role (admin) can do everything
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cart_items' AND policyname = 'service_role all') THEN
    CREATE POLICY "service_role all" ON cart_items
      FOR ALL USING (true);
  END IF;
END $$;

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_cart_items_updated_at()
RETURNS TRIGGER AS $$ BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_cart_items_updated_at') THEN
    CREATE TRIGGER set_cart_items_updated_at
      BEFORE UPDATE ON cart_items
      FOR EACH ROW EXECUTE FUNCTION update_cart_items_updated_at();
  END IF;
END $$;

-- Index for fast user cart lookup
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
