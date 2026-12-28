INSERT INTO public.site_content (key, value) VALUES
 ('about.text1', 'Cosmetilook PY es un distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final, revendedores, peluquerías, salones y distribuidores, con atención directa por WhatsApp.'),
 ('about.text2', 'Hacemos envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa.'),
 ('about.description', 'Distribuidor de productos de cuidado capilar en Paraguay'),
 ('home.about.text', 'Cosmetilook PY es un distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final, revendedores, peluquerías, salones y distribuidores, con atención directa por WhatsApp. Hacemos envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa.'),
 ('home.hero.lead', 'Todo lo que necesitás para tu cabello. Pedí por WhatsApp: envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa.'),
 ('home.steps.3.text', 'Coordinamos la entrega con vos. Envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa.'),
 ('seo.home.description', 'Distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final y a peluquerías, con envíos a todo el país y en el día a zonas cercanas.'),
 ('seo.about.description', 'Conocé Cosmetilook PY, distribuidor de productos de cuidado capilar en Paraguay, con envíos a todo el país.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();