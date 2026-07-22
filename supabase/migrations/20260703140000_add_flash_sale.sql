-- Add flash sale flag to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS flash_sale BOOLEAN NOT NULL DEFAULT false;
