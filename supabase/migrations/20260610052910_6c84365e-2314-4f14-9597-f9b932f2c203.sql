-- analyses: stores every successful analysis tied to a user
CREATE TABLE public.analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  input_text text NOT NULL,
  source_name text,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX analyses_user_created_idx ON public.analyses(user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.analyses TO authenticated;
GRANT ALL ON public.analyses TO service_role;

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own analyses" ON public.analyses
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own analyses" ON public.analyses
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own analyses" ON public.analyses
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- flagged_articles: user-saved/flagged analyses
CREATE TABLE public.flagged_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  input_text text NOT NULL,
  source_name text,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX flagged_articles_user_created_idx ON public.flagged_articles(user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.flagged_articles TO authenticated;
GRANT ALL ON public.flagged_articles TO service_role;

ALTER TABLE public.flagged_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own flagged" ON public.flagged_articles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own flagged" ON public.flagged_articles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own flagged" ON public.flagged_articles
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
