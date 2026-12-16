CREATE TABLE public.picture_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path text NOT NULL,
  picture_key text NOT NULL,
  action text NOT NULL,
  object_path text,
  caption text,
  updated_by uuid NOT NULL DEFAULT auth.uid(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_path, picture_key),
  CHECK (action IN ('hide','replace')),
  CHECK (length(page_path) BETWEEN 1 AND 300),
  CHECK (length(picture_key) BETWEEN 1 AND 2000),
  CHECK (caption IS NULL OR length(caption) <= 1000),
  CHECK (object_path IS NULL OR object_path ~ '^teaching/[a-zA-Z0-9-]+\.(png|jpg|jpeg|webp)$'),
  CHECK (action <> 'replace' OR object_path IS NOT NULL)
);
GRANT SELECT ON public.picture_overrides TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.picture_overrides TO authenticated;
GRANT ALL ON public.picture_overrides TO service_role;
ALTER TABLE public.picture_overrides ENABLE ROW LEVEL SECURITY;
CREATE INDEX picture_overrides_page_idx ON public.picture_overrides(page_path);
CREATE POLICY "Readers see picture changes" ON public.picture_overrides FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Editors add picture changes" ON public.picture_overrides FOR INSERT TO authenticated WITH CHECK (public.is_editor(auth.uid()) AND updated_by = auth.uid());
CREATE POLICY "Editors update picture changes" ON public.picture_overrides FOR UPDATE TO authenticated USING (public.is_editor(auth.uid())) WITH CHECK (public.is_editor(auth.uid()) AND updated_by = auth.uid());
CREATE POLICY "Editors remove picture changes" ON public.picture_overrides FOR DELETE TO authenticated USING (public.is_editor(auth.uid()));