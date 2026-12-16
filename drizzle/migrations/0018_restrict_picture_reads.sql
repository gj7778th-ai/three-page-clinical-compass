drop policy if exists "Readers see guide teaching pictures" on public.guide_pictures;
create policy "Editors read guide pictures" on public.guide_pictures for select to authenticated using ((select public.is_editor((select auth.uid()))));
drop policy if exists "Readers see picture changes" on public.picture_overrides;
create policy "Editors read picture changes" on public.picture_overrides for select to authenticated using ((select public.is_editor((select auth.uid()))));