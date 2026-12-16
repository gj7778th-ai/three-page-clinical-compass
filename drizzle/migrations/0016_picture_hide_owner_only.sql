DROP POLICY "Editors add picture changes" ON public.picture_overrides;
DROP POLICY "Editors update picture changes" ON public.picture_overrides;
DROP POLICY "Editors remove picture changes" ON public.picture_overrides;
CREATE POLICY "Editors add picture changes" ON public.picture_overrides FOR INSERT TO authenticated
  WITH CHECK (public.is_editor(auth.uid()) AND updated_by = auth.uid() AND (action <> 'hide' OR public.has_role(auth.uid(), 'admin')));
CREATE POLICY "Editors update picture changes" ON public.picture_overrides FOR UPDATE TO authenticated
  USING (public.is_editor(auth.uid()) AND (action <> 'hide' OR public.has_role(auth.uid(), 'admin')))
  WITH CHECK (public.is_editor(auth.uid()) AND updated_by = auth.uid() AND (action <> 'hide' OR public.has_role(auth.uid(), 'admin')));
CREATE POLICY "Owner removes picture changes" ON public.picture_overrides FOR DELETE TO authenticated
  USING (public.is_editor(auth.uid()) AND (action <> 'hide' OR public.has_role(auth.uid(), 'admin')));