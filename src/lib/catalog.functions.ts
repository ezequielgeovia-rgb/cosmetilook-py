import { createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { ttlCache } from "@/lib/ttl-cache";

/** Lectura pública del catálogo (solo filas visibles según las reglas de la base de datos). */
const loadCatalog = async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const db = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [products, categories, lines, images, combos, items, settings, contentRes] = await Promise.all([
    db.from("products").select("id,slug,name,brand,category_id,line_id,description,benefits,active_ingredients,properties,hair_type,presentation,how_to_use,image_url,legacy_image,price,compare_at_price,is_offer,discount_percent,status,featured,featured_order,sort_order").order("sort_order").order("name"),
    db.from("categories").select("id,name,slug,description,image_url,sort_order").order("sort_order"),
    db.from("product_lines").select("id,name,slug,sort_order").order("sort_order"),
    db.from("product_images").select("product_id,url,sort_order").order("sort_order"),
    db.from("combos").select("id,name,slug,description,image_url,combo_price,status,sort_order").order("sort_order"),
    db.from("combo_items").select("combo_id,product_id,quantity"),
    db.from("settings").select("*").eq("id", 1).maybeSingle(),
    // Textos y fotos editables desde /admin. Si la tabla aún no existe, se ignora y el sitio usa los textos originales.
    (db as unknown as SupabaseClient).from("site_content").select("key,value"),
  ]);
  const content: Record<string, string> = {};
  if (!contentRes.error) for (const r of (contentRes.data ?? []) as { key: string; value: string }[]) if (r.value) content[r.key] = r.value;
  const err = products.error || categories.error || lines.error || images.error || combos.error || items.error || settings.error;
  if (err) throw new Error(err.message);
  return {
    products: products.data ?? [],
    categories: categories.data ?? [],
    lines: lines.data ?? [],
    images: images.data ?? [],
    combos: combos.data ?? [],
    comboItems: items.data ?? [],
    settings: settings.data,
    content,
  };
};

// El catálogo se vuelve a leer como mucho cada 20 s: la portada responde más rápido y la base de datos recibe menos pedidos.
// Lo que edites en el panel se ve en la web en menos de 20 segundos. En desarrollo no se guarda nada.
const cachedCatalog = ttlCache(import.meta.env.PROD ? 20_000 : 0, loadCatalog);

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(() => cachedCatalog());
