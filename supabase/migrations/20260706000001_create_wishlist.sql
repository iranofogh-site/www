-- ============================================
-- Migration: 20260706000001_create_wishlist.sql
-- ============================================

-- Create wishlist_items table for user wishlists
CREATE TABLE IF NOT EXISTS wishlist_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Enable Row Level Security
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;

-- Users can read only their own wishlist
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'wishlist_items' AND policyname = 'users can select own wishlist') THEN
    CREATE POLICY "users can select own wishlist" ON wishlist_items
      FOR SELECT USING (auth.uid()::text = user_id);
  END IF;
END $$;

-- Users can insert their own wishlist items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'wishlist_items' AND policyname = 'users can insert own wishlist') THEN
    CREATE POLICY "users can insert own wishlist" ON wishlist_items
      FOR INSERT WITH CHECK (auth.uid()::text = user_id);
  END IF;
END $$;

-- Users can delete their own wishlist items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'wishlist_items' AND policyname = 'users can delete own wishlist') THEN
    CREATE POLICY "users can delete own wishlist" ON wishlist_items
      FOR DELETE USING (auth.uid()::text = user_id);
  END IF;
END $$;

-- Service role (admin) can do everything
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'wishlist_items' AND policyname = 'service_role all') THEN
    CREATE POLICY "service_role all" ON wishlist_items
      FOR ALL USING (true);
  END IF;
END $$;

-- Index for fast user wishlist lookup
CREATE INDEX IF NOT EXISTS idx_wishlist_items_user_id ON wishlist_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_items_product_id ON wishlist_items(product_id);
