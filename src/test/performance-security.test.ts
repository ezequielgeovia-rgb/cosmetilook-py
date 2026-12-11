import { describe, expect, it, vi } from "vitest";
import { SECURITY_HEADERS, withSecurityHeaders } from "@/lib/security-headers";
import { ttlCache } from "@/lib/ttl-cache";
import { teaser } from "@/lib/text";
import { looksLikeAuthContext } from "@/lib/auth-attacher-lazy";
import { breadcrumbJsonLd, graph, jsonLdScript, organizationJsonLd, productJsonLd, siteOrigin, websiteJsonLd, DEFAULT_ORIGIN } from "@/lib/structured-data";

describe("encabezados de seguridad", () => {
  it("el sitio publicado envía X-Frame-Options y frame-ancestors, y deja entrar al editor de Lovable", () => {
    const r = withSecurityHeaders(new Response("hola"), true);
    expect(r.headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(r.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self' https://lovable.dev");
    expect(r.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(Object.keys(SECURITY_HEADERS)).toHaveLength(5);
  });
  it("en desarrollo (vista previa del editor) no cambia nada", () => {
    const original = new Response("hola");
    expect(withSecurityHeaders(original, false)).toBe(original);
  });
  it("no pisa encabezados que ya existían y funciona con respuestas de encabezados bloqueados", () => {
    const r = withSecurityHeaders(new Response("x", { headers: { "X-Frame-Options": "DENY" } }), true);
    expect(r.headers.get("X-Frame-Options")).toBe("DENY");
    const redirect = withSecurityHeaders(Response.redirect("https://example.com/", 302), true);
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});

describe("caché del catálogo", () => {
  it("reutiliza el resultado dentro del tiempo y recarga después", async () => {
    let t = 0; let clock = 0; const load = vi.fn(async () => ({ n: ++t }));
    const get = ttlCache(1000, load, () => clock);
    expect((await get()).n).toBe(1); expect((await get()).n).toBe(1);
    clock = 999; expect((await get()).n).toBe(1);
    clock = 1001; expect((await get()).n).toBe(2);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it("una visita cancelada a la mitad NO bloquea a las siguientes (el error que dejó el sitio caído)", async () => {
    let calls = 0;
    const get = ttlCache(1000, () => (++calls === 1 ? new Promise<number>(() => {}) : Promise.resolve(calls)));
    void get(); // visita A: su carga nunca termina (se canceló)
    const b = await Promise.race([get(), new Promise<string>((r) => setTimeout(() => r("BLOQUEADA"), 200))]);
    expect(b).toBe(2); // visita B responde con su propia carga
  });
  it("nunca devuelve una promesa guardada de otra visita, y los errores no se guardan", async () => {
    let calls = 0; const get = ttlCache(1000, async () => { calls++; await new Promise((r) => setTimeout(r, 10)); return calls; });
    await Promise.all([get(), get(), get()]); expect(calls).toBe(3);
    let fail = true; const g2 = ttlCache(1000, async () => { if (fail) throw new Error("x"); return 7; });
    await expect(g2()).rejects.toThrow(); fail = false; expect(await g2()).toBe(7);
  });
  it("con tiempo 0 (desarrollo) siempre recarga", async () => {
    let n = 0; const g = ttlCache(0, async () => ++n); await g(); await g(); expect(n).toBe(2);
  });
});

describe("resumen de descripciones", () => {
  it("deja la primera oración si es corta", () => {
    expect(teaser("Te permite activar el brillo de tu cabello. Su fórmula contiene Velvesil.")).toBe("Te permite activar el brillo de tu cabello.");
  });
  it("corta en una palabra entera cuando es muy larga", () => {
    const t = teaser("ARGAN MAGIC IYOSEI® spray para peinar con protección térmica y efecto anti-frizz, repara, hidrata, nutre y otorga un brillo extremo a la fibra capilar en un solo paso.");
    expect(t.length).toBeLessThanOrEqual(92); expect(t.endsWith("…")).toBe(true); expect(t).not.toMatch(/\s…$/);
  });
  it("tolera vacíos", () => { expect(teaser(null)).toBe(""); expect(teaser("   ")).toBe(""); });
});

describe("carga diferida de la sesión", () => {
  it("en el panel o con sesión guardada se usa; para visitantes del catálogo, no", () => {
    expect(looksLikeAuthContext("/admin/productos", [])).toBe(true);
    expect(looksLikeAuthContext("/auth", [])).toBe(true);
    expect(looksLikeAuthContext("/", ["sb-abc-auth-token"])).toBe(true);
    expect(looksLikeAuthContext("/", ["cosmetilook:pedido:v1"])).toBe(false);
    expect(looksLikeAuthContext("/productos", [])).toBe(false);
  });
});

describe("datos estructurados", () => {
  const settings = { trade_name: "Cosmetilook PY", whatsapp_number: "595987532151", instagram_user: "@cosmetilook_py", email: "a@b.py", logo_url: null, city: "", department: "" };
  it("la organización incluye contacto e Instagram y omite lo vacío", () => {
    const o = organizationJsonLd(settings, DEFAULT_ORIGIN) as Record<string, unknown>;
    expect(o["name"]).toBe("Cosmetilook PY"); expect(o["sameAs"]).toEqual(["https://instagram.com/cosmetilook_py"]);
    expect(JSON.stringify(o)).toContain("+595987532151"); expect("logo" in o).toBe(false);
  });
  const prod = { name: "Protector Capilar", slug: "protector", brand: "IYOSEI", category: "Protectores", description: "Brillo.", presentation: "150 gr", image: "https://x.test/a.jpg", gallery: [], price: 51500, status: "available" as const };
  it("un producto disponible declara precio en guaraníes y stock", () => {
    const p = productJsonLd(prod, settings, DEFAULT_ORIGIN) as { offers: Record<string, unknown>; name: string };
    expect(p.name).toBe("Protector Capilar 150 gr"); expect(p.offers["priceCurrency"]).toBe("PYG");
    expect(p.offers["price"]).toBe(51500); expect(p.offers["availability"]).toBe("https://schema.org/InStock");
  });
  it("'próximamente' no promete una oferta, y sin stock lo dice", () => {
    expect("offers" in (productJsonLd({ ...prod, status: "coming_soon" }, settings, DEFAULT_ORIGIN) as object)).toBe(false);
    const o = (productJsonLd({ ...prod, status: "out_of_stock" }, settings, DEFAULT_ORIGIN) as { offers: Record<string, unknown> }).offers;
    expect(o["availability"]).toBe("https://schema.org/OutOfStock");
  });
  it("la dirección de la web solo acepta https válido", () => {
    expect(siteOrigin({ "seo.site_url": "https://www.cosmetilook.com.py/" })).toBe("https://www.cosmetilook.com.py");
    for (const bad of ["http://x.com", "javascript:alert(1)", "https://x.com/ruta", "", "https://a b.com"]) expect(siteOrigin({ "seo.site_url": bad })).toBe(DEFAULT_ORIGIN);
  });
  it("el JSON-LD no puede cerrar la etiqueta <script>", () => {
    const s = jsonLdScript(graph(websiteJsonLd("</script><script>alert(1)</script>", DEFAULT_ORIGIN), breadcrumbJsonLd([{ name: "Productos", path: "/productos" }], DEFAULT_ORIGIN)));
    expect(s.type).toBe("application/ld+json"); expect(s.children).not.toContain("</script>");
    expect(JSON.parse(s.children)["@graph"]).toHaveLength(2);
  });
});
