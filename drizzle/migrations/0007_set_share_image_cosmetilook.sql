INSERT INTO public.site_content (key, value, updated_at)
VALUES ('seo.image', 'https://cosmetilookpy.lovable.app/__l5e/assets-v1/8df3b84d-cedb-4d24-a7be-65eff2081bb5/cosmetilookpy-vista-previa.png', now())
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();