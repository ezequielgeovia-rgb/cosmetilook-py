import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getPublicCatalog } from "@/lib/catalog.functions";
import { productImage } from "./product-images";
import type { Combo, Product, SiteSettings } from "./catalog-types";

export type { Product, ProductStatus, Combo, SiteSettings } from "./catalog-types";
export { statusLabel, formatGs } from "./catalog-types";

/** Datos públicos: vienen de la base de datos administrada desde /admin. */
export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getPublicCatalog(),
  staleTime: 15_000,
});

export const defaultSettings: SiteSettings = {
  company_name: "Distri Look", trade_name: "Cosmetilook PY", whatsapp_number: "", whatsapp_display: "", instagram_user: "", email: "",
  address: "", city: "", department: "", about_text: "",
  general_message: "Hola Cosmetilook PY, quiero recibir información sobre sus productos.",
  product_message: "Hola Cosmetilook PY, quiero consultar por el producto [PRODUCTO].",
  soon_message: "Hola Cosmetilook PY, quiero consultar cuándo estará disponible el producto [PRODUCTO].",
  combo_message: "Hola Cosmetilook PY, quiero consultar por el combo [COMBO].",
  logo_url: null, favicon_url: null, catalog_pdf_url: null,
};

type Raw = Awaited<ReturnType<typeof getPublicCatalog>>;

export function buildCatalog(raw: Raw) {
  const catById = new Map(raw.categories.map((c) => [c.id, c]));
  const lineById = new Map(raw.lines.map((l) => [l.id, l]));
  const gallery = new Map<string, string[]>();
  raw.images.forEach((i) => gallery.set(i.product_id, [...(gallery.get(i.product_id) ?? []), i.url]));
  const num = (v: unknown) => (v == null ? null : Number(v));
  const products: Product[] = raw.products
    // Un producto de una categoría oculta tampoco se muestra.
    .filter((p) => !p.category_id || catById.has(p.category_id))
    .map((p) => {
      const compare = num(p.compare_at_price);
      const discount = num(p.discount_percent);
      let price = num(p.price);
      if (price == null && compare != null && discount) price = Math.round(compare * (1 - discount / 100));
      return {
        id: p.id, slug: p.slug, name: p.name, brand: p.brand,
        category: (p.category_id && catById.get(p.category_id)?.name) || "",
        line: (p.line_id && lineById.get(p.line_id)?.name) || "",
        description: p.description, benefits: p.benefits, activeIngredients: p.active_ingredients, properties: p.properties,
        hairType: p.hair_type, presentation: p.presentation, howToUse: p.how_to_use,
        image: p.image_url || (p.legacy_image ? productImage(p.legacy_image) : null),
        gallery: gallery.get(p.id) ?? [],
        status: p.status as Product["status"], featured: p.featured, featuredOrder: p.featured_order,
        price, compareAtPrice: compare, isOffer: p.is_offer || (compare != null && price != null && compare > price), discountPercent: discount,
      };
    });
  const byId = new Map(products.map((p) => [p.id, p]));
  const combos: Combo[] = raw.combos.map((c) => {
    const items = raw.comboItems.filter((i) => i.combo_id === c.id).map((i) => ({ product: byId.get(i.product_id)!, quantity: i.quantity })).filter((i) => i.product);
    const priced = items.every((i) => i.product.price != null);
    return {
      id: c.id, name: c.name, slug: c.slug, description: c.description, image: c.image_url, status: c.status as Combo["status"],
      comboPrice: num(c.combo_price),
      normalPrice: items.length && priced ? items.reduce((s, i) => s + (i.product.price ?? 0) * i.quantity, 0) : null,
      items,
    };
  });
  const categories = raw.categories
    .map((c) => {
      const list = products.filter((p) => p.category === c.name);
      return { name: c.name, slug: c.slug, description: c.description, image: c.image_url || list.find((p) => p.image)?.image || "", count: list.length };
    })
    .filter((c) => c.count > 0);
  const settings: SiteSettings = { ...defaultSettings, ...(raw.settings ?? {}) } as SiteSettings;
  const lineOrder = raw.lines.map((l) => l.name);
  const unique = (key: "category" | "line" | "brand") => {
    const values = [...new Set(products.map((p) => p[key]).filter(Boolean))];
    if (key === "category") return categories.map((c) => c.name).filter((c) => values.includes(c));
    if (key === "line") return lineOrder.filter((l) => values.includes(l));
    return values;
  };
  const uniqueArray = (key: "hairType") => [...new Set(products.flatMap((p) => p[key]))];
  const featured = products.filter((p) => p.featured).sort((a, b) => a.featuredOrder - b.featuredOrder);
  const content: Record<string, string> = raw.content ?? {};
  return { products, combos, categories, settings, unique, uniqueArray, featured, content };
}

export function useCatalog() {
  const { data } = useSuspenseQuery(catalogQuery);
  return useMemo(() => buildCatalog(data), [data]);
}
export const useSettings = () => useCatalog().settings;

const fill = (tpl: string, token: string, value: string) => (tpl.includes(token) ? tpl.split(token).join(value) : `${tpl} ${value}`.trim());
export const consultMessage = (p: Product, s: SiteSettings) =>
  fill(p.status === "coming_soon" ? s.soon_message : s.product_message, "[PRODUCTO]", `${p.name}${p.presentation ? ` (${p.presentation})` : ""}`);
export const comboMessage = (c: Combo, s: SiteSettings) => fill(s.combo_message, "[COMBO]", c.name);
