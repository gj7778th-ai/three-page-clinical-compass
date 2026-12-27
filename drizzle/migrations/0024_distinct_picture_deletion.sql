ALTER TABLE public.picture_overrides DROP CONSTRAINT picture_overrides_action_check;
ALTER TABLE public.picture_overrides ADD CONSTRAINT picture_overrides_action_check CHECK (action IN ('hide','replace','delete'));
ALTER TABLE public.picture_overrides ADD CONSTRAINT picture_delete_clears_slot CHECK (action <> 'delete' OR (object_path IS NULL AND caption IS NULL));
DROP POLICY "Editors add picture changes" ON public.picture_overrides;
DROP POLICY "Editors update picture changes" ON public.picture_overrides;
DROP POLICY "Owner removes picture changes" ON public.picture_overrides;
CREATE POLICY "Editors add picture changes" ON public.picture_overrides FOR INSERT TO authenticated WITH CHECK (public.is_editor(auth.uid()) AND updated_by=auth.uid() AND (action NOT IN ('hide','delete') OR public.has_role(auth.uid(),'admin')));
CREATE POLICY "Editors update picture changes" ON public.picture_overrides FOR UPDATE TO authenticated USING (public.is_editor(auth.uid()) AND (action NOT IN ('hide','delete') OR public.has_role(auth.uid(),'admin'))) WITH CHECK (public.is_editor(auth.uid()) AND updated_by=auth.uid() AND (action NOT IN ('hide','delete') OR public.has_role(auth.uid(),'admin')));
CREATE POLICY "Owner removes picture changes" ON public.picture_overrides FOR DELETE TO authenticated USING (public.is_editor(auth.uid()) AND (action NOT IN ('hide','delete') OR public.has_role(auth.uid(),'admin')));