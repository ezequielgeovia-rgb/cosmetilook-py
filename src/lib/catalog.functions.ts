import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Lectura pública del catálogo (solo filas visibles según las reglas de la base de datos). */
export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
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
  const [products, categories, lines, images, combos, items, settings] = await Promise.all([
    db.from("products").select("id,slug,name,brand,category_id,line_id,description,benefits,active_ingredients,properties,hair_type,presentation,how_to_use,image_url,legacy_image,price,compare_at_price,is_offer,discount_percent,status,featured,featured_order,sort_order").order("sort_order").order("name"),
    db.from("categories").select("id,name,slug,description,image_url,sort_order").order("sort_order"),
    db.from("product_lines").select("id,name,slug,sort_order").order("sort_order"),
    db.from("product_images").select("product_id,url,sort_order").order("sort_order"),
    db.from("combos").select("id,name,slug,description,image_url,combo_price,status,sort_order").order("sort_order"),
    db.from("combo_items").select("combo_id,product_id,quantity"),
    db.from("settings").select("*").eq("id", 1).maybeSingle(),
  ]);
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
  };
});
