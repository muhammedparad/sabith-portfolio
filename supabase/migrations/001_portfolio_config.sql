-- Run this SQL in your Supabase Dashboard -> SQL Editor (or via Supabase MCP once authenticated)

CREATE TABLE IF NOT EXISTS public.portfolio_config (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.portfolio_config ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'portfolio_config' AND policyname = 'Public read portfolio_config'
  ) THEN
    CREATE POLICY "Public read portfolio_config"
      ON public.portfolio_config FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'portfolio_config' AND policyname = 'Public insert portfolio_config'
  ) THEN
    CREATE POLICY "Public insert portfolio_config"
      ON public.portfolio_config FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'portfolio_config' AND policyname = 'Public update portfolio_config'
  ) THEN
    CREATE POLICY "Public update portfolio_config"
      ON public.portfolio_config FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END $$;
