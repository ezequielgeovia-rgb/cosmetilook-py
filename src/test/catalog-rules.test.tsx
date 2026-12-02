import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/catalog.functions", () => ({ getPublicCatalog: vi.fn() }));
import { buildCatalog, consultMessage, defaultSettings } from "@/data/catalog";

const base = { brand: "IYOSEI", line_id: null, description: "", benefits: [], active_ingredients: [], properties: [], hair_type: [], presentation: "230 ml", how_to_use: "", image_url: null, legacy_image: null, price: null, compare_at_price: null, is_offer: false, discount_percent: null, status: "available", featured: false, featured_order: 0, sort_order: 0 };
const raw = (products: object[], categories = [{ id: "c1", name: "Shampoo", slug: "shampoo", description: "", image_url: null, sort_order: 1 }]) =>
  ({ products, categories, lines: [], images: [], combos: [], comboItems: [], settings: null }) as never;

describe("reglas del catálogo", () => {
  it("con precio anterior 100.000 y 15% de descuento el precio queda en 85.000 y es oferta", () => {
    const { products } = buildCatalog(raw([{ ...base, id: "p1", slug: "a", name: "A", category_id: "c1", compare_at_price: 100000, discount_percent: 15 }]));
    expect(products[0]!.price).toBe(85000);
    expect(products[0]!.isOffer).toBe(true);
  });
  it("un producto de una categoría oculta no aparece en la web", () => {
    const { products } = buildCatalog(raw([{ ...base, id: "p1", slug: "a", name: "A", category_id: "oculta" }]));
    expect(products).toHaveLength(0);
  });
  it("los productos Próximamente usan el mensaje de disponibilidad", () => {
    const { products } = buildCatalog(raw([{ ...base, id: "p1", slug: "a", name: "Shampoo X", category_id: "c1", status: "coming_soon" }]));
    expect(consultMessage(products[0]!, defaultSettings)).toBe("Hola Cosmetilook PY, quiero consultar cuándo estará disponible el producto Shampoo X (230 ml).");
  });
});
