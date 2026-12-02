DROP POLICY IF EXISTS "public settings" ON public.settings;
CREATE POLICY "public settings" ON public.settings FOR SELECT TO anon, authenticated USING (id = 1);