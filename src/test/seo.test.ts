import { describe, expect, it } from "vitest";
import { seo, seoPage } from "@/lib/seo";

const get = (r: { meta: { title?: string; name?: string; property?: string; content?: string }[] }, k: string) =>
  r.meta.find((m) => m.property === k || m.name === k)?.content;

describe("vista previa al compartir", () => {
  it("sin ediciones usa los textos originales, tal cual", () => {
    const r = seoPage({}, "home");
    expect(r.meta[0]?.title).toBe("Cosmetilook PY – Productos IYOSEI para el cuidado capilar en Paraguay");
    expect(get(r, "og:image")).toBeUndefined();
  });
  it("lo editado en el panel reemplaza título, descripción y foto", () => {
    const r = seoPage({ "seo.home.title": "Cosmetilook PY | Cuidado capilar", "seo.home.description": "Pedí por WhatsApp.", "seo.image": "https://x.test/a.jpg" }, "home");
    expect(r.meta[0]?.title).toBe("Cosmetilook PY | Cuidado capilar");
    expect(get(r, "og:description")).toBe("Pedí por WhatsApp.");
    expect(get(r, "og:image")).toBe("https://x.test/a.jpg");
    expect(get(r, "twitter:image")).toBe("https://x.test/a.jpg");
  });
  it("cada página tiene su propio texto y el título editado no recibe sufijos", () => {
    expect(seoPage({}, "catalog").meta[0]?.title).toBe("Catálogo | Cosmetilook PY");
    expect(seoPage({ "seo.catalog.title": "Mi catálogo" }, "catalog").meta[0]?.title).toBe("Mi catálogo");
  });
  it("un producto compartido muestra su propia foto", () => {
    const r = seo("Shampoo 400 ml", "Descripción", "https://x.test/p.webp");
    expect(r.meta[0]?.title).toBe("Shampoo 400 ml | Cosmetilook PY");
    expect(get(r, "og:image")).toBe("https://x.test/p.webp");
    expect(get(seo("Términos", "x"), "og:image")).toBeUndefined();
  });
});
