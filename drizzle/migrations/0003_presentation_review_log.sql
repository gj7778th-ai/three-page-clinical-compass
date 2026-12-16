CREATE TABLE public.presentation_review_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  presentation_number text NOT NULL,
  reviewed_on date NOT NULL DEFAULT current_date,
  changes text NOT NULL DEFAULT '',
  follow_up text NOT NULL DEFAULT '',
  follow_up_due date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.presentation_review_log TO authenticated;
GRANT ALL ON public.presentation_review_log TO service_role;
ALTER TABLE public.presentation_review_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX presentation_review_log_num_idx ON public.presentation_review_log (presentation_number, reviewed_on DESC);
CREATE INDEX presentation_review_log_due_idx ON public.presentation_review_log (follow_up_due) WHERE follow_up_due IS NOT NULL;
CREATE POLICY "Owner reads review log" ON public.presentation_review_log FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner adds review log" ON public.presentation_review_log FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits review log" ON public.presentation_review_log FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner deletes review log" ON public.presentation_review_log FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));