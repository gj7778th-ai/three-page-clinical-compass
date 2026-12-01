CREATE TABLE public.emq_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  set_id text NOT NULL,
  topic text NOT NULL DEFAULT '',
  question_type text NOT NULL DEFAULT '',
  picks jsonb NOT NULL DEFAULT '[]'::jsonb,
  keys jsonb NOT NULL DEFAULT '[]'::jsonb,
  score numeric NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.emq_attempts TO authenticated;
GRANT ALL ON public.emq_attempts TO service_role;
ALTER TABLE public.emq_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX emq_attempts_user_created_idx ON public.emq_attempts (user_id, created_at DESC);
CREATE POLICY "Users read own EMQ attempts" ON public.emq_attempts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users add own EMQ attempts" ON public.emq_attempts FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own EMQ attempts" ON public.emq_attempts FOR DELETE TO authenticated USING (user_id = (select auth.uid()));