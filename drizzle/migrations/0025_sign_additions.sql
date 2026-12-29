CREATE TABLE public.sign_additions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug text NOT NULL CHECK (page_slug ~ '^[a-z0-9-]{1,120}$'),
  section_id text NOT NULL CHECK (char_length(section_id) BETWEEN 1 AND 200),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  appearance text NOT NULL DEFAULT '' CHECK (char_length(appearance) <= 4000),
  meaning text NOT NULL DEFAULT '' CHECK (char_length(meaning) <= 4000),
  hidden boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sign_additions_page_slug_idx ON public.sign_additions (page_slug, created_at);
GRANT SELECT ON public.sign_additions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sign_additions TO authenticated;
GRANT ALL ON public.sign_additions TO service_role;
ALTER TABLE public.sign_additions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads visible sign additions" ON public.sign_additions FOR SELECT TO anon, authenticated USING (hidden = false);
CREATE POLICY "Editors read all sign additions" ON public.sign_additions FOR SELECT TO authenticated USING ((SELECT public.is_editor((SELECT auth.uid()))));
CREATE POLICY "Editors add sign additions" ON public.sign_additions FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_editor((SELECT auth.uid()))) AND created_by = (SELECT auth.uid()));
CREATE POLICY "Editors update sign additions" ON public.sign_additions FOR UPDATE TO authenticated USING ((SELECT public.is_editor((SELECT auth.uid())))) WITH CHECK ((SELECT public.is_editor((SELECT auth.uid()))));
CREATE POLICY "Owner deletes sign additions" ON public.sign_additions FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));