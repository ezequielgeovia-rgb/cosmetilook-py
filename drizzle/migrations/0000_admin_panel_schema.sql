CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, role public.app_role NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (user_id, role));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role(auth.uid(), 'admin') $$;
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());
CREATE OR REPLACE FUNCTION public.admin_exists() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') $$;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.claim_first_admin() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(424242);
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN RETURN public.is_admin(); END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin');
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_first_admin() FROM anon, public; GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TABLE public.categories (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE, slug text NOT NULL UNIQUE, description text NOT NULL DEFAULT '', image_url text, sort_order int NOT NULL DEFAULT 0, visible boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.product_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE, slug text NOT NULL UNIQUE, description text NOT NULL DEFAULT '', sort_order int NOT NULL DEFAULT 0, visible boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, name text NOT NULL, brand text NOT NULL DEFAULT 'IYOSEI',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL, line_id uuid REFERENCES public.product_lines(id) ON DELETE SET NULL,
  description text NOT NULL DEFAULT '', benefits text[] NOT NULL DEFAULT '{}', active_ingredients text[] NOT NULL DEFAULT '{}', properties text[] NOT NULL DEFAULT '{}', hair_type text[] NOT NULL DEFAULT '{}',
  presentation text NOT NULL DEFAULT '', how_to_use text NOT NULL DEFAULT '',
  image_url text, legacy_image text,
  price numeric(12,0), compare_at_price numeric(12,0), is_offer boolean NOT NULL DEFAULT false, discount_percent numeric(5,2),
  stock int, low_stock_threshold int NOT NULL DEFAULT 3,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','coming_soon','out_of_stock')),
  visible boolean NOT NULL DEFAULT true, featured boolean NOT NULL DEFAULT false, featured_order int NOT NULL DEFAULT 0, sort_order int NOT NULL DEFAULT 0,
  deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX ON public.products (sort_order);
CREATE TABLE public.product_images (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, url text NOT NULL, sort_order int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.combos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text NOT NULL UNIQUE, description text NOT NULL DEFAULT '', image_url text, combo_price numeric(12,0),
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','coming_soon','out_of_stock')), visible boolean NOT NULL DEFAULT true, sort_order int NOT NULL DEFAULT 0,
  deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.combo_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), combo_id uuid NOT NULL REFERENCES public.combos(id) ON DELETE CASCADE, product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, quantity int NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (combo_id, product_id));
CREATE TABLE public.settings (id int PRIMARY KEY DEFAULT 1 CHECK (id = 1), company_name text NOT NULL DEFAULT '', trade_name text NOT NULL DEFAULT '', whatsapp_number text NOT NULL DEFAULT '', whatsapp_display text NOT NULL DEFAULT '', instagram_user text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', address text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '', department text NOT NULL DEFAULT '', about_text text NOT NULL DEFAULT '',
  general_message text NOT NULL DEFAULT '', product_message text NOT NULL DEFAULT '', soon_message text NOT NULL DEFAULT '', combo_message text NOT NULL DEFAULT '', logo_url text, favicon_url text, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.inquiries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK (kind IN ('contacto','distribuidores','pedido')), name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200), phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 60), email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 200), city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 120), message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 4000), details jsonb NOT NULL DEFAULT '{}'::jsonb, status text NOT NULL DEFAULT 'nueva' CHECK (status IN ('nueva','atendida','archivada')), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());

DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['categories','product_lines','products','combos','settings','inquiries'] LOOP
  EXECUTE format('CREATE TRIGGER %I_touch BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', t, t); END LOOP; END $$;

GRANT SELECT ON public.categories, public.product_lines, public.products, public.product_images, public.combos, public.combo_items, public.settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories, public.product_lines, public.products, public.product_images, public.combos, public.combo_items, public.settings TO authenticated;
GRANT INSERT ON public.inquiries TO anon, authenticated; GRANT SELECT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT ALL ON public.categories, public.product_lines, public.products, public.product_images, public.combos, public.combo_items, public.settings, public.inquiries TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY; ALTER TABLE public.product_lines ENABLE ROW LEVEL SECURITY; ALTER TABLE public.products ENABLE ROW LEVEL SECURITY; ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY; ALTER TABLE public.combos ENABLE ROW LEVEL SECURITY; ALTER TABLE public.combo_items ENABLE ROW LEVEL SECURITY; ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY; ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public visible categories" ON public.categories FOR SELECT TO anon, authenticated USING (visible OR public.is_admin());
CREATE POLICY "public visible lines" ON public.product_lines FOR SELECT TO anon, authenticated USING (visible OR public.is_admin());
CREATE POLICY "public visible products" ON public.products FOR SELECT TO anon, authenticated USING ((visible AND deleted_at IS NULL) OR public.is_admin());
CREATE POLICY "public product images" ON public.product_images FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.visible AND p.deleted_at IS NULL) OR public.is_admin());
CREATE POLICY "public visible combos" ON public.combos FOR SELECT TO anon, authenticated USING ((visible AND deleted_at IS NULL) OR public.is_admin());
CREATE POLICY "public combo items" ON public.combo_items FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.combos c WHERE c.id = combo_id AND c.visible AND c.deleted_at IS NULL) OR public.is_admin());
CREATE POLICY "public settings" ON public.settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "anyone sends inquiry" ON public.inquiries FOR INSERT TO anon, authenticated WITH CHECK (status = 'nueva' AND kind IN ('contacto','distribuidores'));
CREATE POLICY "admin reads inquiries" ON public.inquiries FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admin updates inquiries" ON public.inquiries FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin deletes inquiries" ON public.inquiries FOR DELETE TO authenticated USING (public.is_admin());
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['categories','product_lines','products','product_images','combos','combo_items','settings'] LOOP
  EXECUTE format('CREATE POLICY "admin insert %1$s" ON public.%1$I FOR INSERT TO authenticated WITH CHECK (public.is_admin())', t);
  EXECUTE format('CREATE POLICY "admin update %1$s" ON public.%1$I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
  EXECUTE format('CREATE POLICY "admin delete %1$s" ON public.%1$I FOR DELETE TO authenticated USING (public.is_admin())', t);
END LOOP; END $$;

CREATE POLICY "media admin read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "media admin insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "media admin update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "media admin delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media' AND public.is_admin());