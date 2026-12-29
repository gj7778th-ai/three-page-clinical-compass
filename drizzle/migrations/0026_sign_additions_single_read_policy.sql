DROP POLICY "Anyone reads visible sign additions" ON public.sign_additions;
DROP POLICY "Editors read all sign additions" ON public.sign_additions;
CREATE POLICY "Visitors read visible sign additions" ON public.sign_additions FOR SELECT TO anon USING (hidden = false);
CREATE POLICY "Signed-in read visible, editors read all sign additions" ON public.sign_additions FOR SELECT TO authenticated USING (hidden = false OR (SELECT public.is_editor((SELECT auth.uid()))));