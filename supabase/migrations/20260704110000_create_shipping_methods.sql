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
