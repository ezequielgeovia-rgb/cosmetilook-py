-- Textos y fotos del sitio editables desde /admin ("Textos y fotos").
-- Una fila por campo: key = identificador, value = texto o URL de imagen.
CREATE TABLE IF NOT EXISTS public.site_content (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
DROP POLICY IF EXISTS "public site content" ON public.site_content;
CREATE POLICY "public site content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin insert site_content" ON public.site_content;
CREATE POLICY "admin insert site_content" ON public.site_content FOR INSERT TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin update site_content" ON public.site_content;
CREATE POLICY "admin update site_content" ON public.site_content FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin delete site_content" ON public.site_content;
CREATE POLICY "admin delete site_content" ON public.site_content FOR DELETE TO authenticated USING (public.is_admin());
