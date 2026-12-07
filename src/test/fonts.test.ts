import { describe, expect, it } from "vitest";
import { BODY_FONTS, HEADING_FONTS, fontVariablesCss, googleFontsHref, resolveFonts } from "@/data/fonts";
import { CONTENT_DEFAULTS, CONTENT_GROUPS } from "@/data/site-content";

describe("tipografías editables", () => {
  it("sin elección usa las originales", () => {
    const f = resolveFonts({});
    expect(f.heading.family).toBe("Bodoni Moda");
    expect(f.body.family).toBe("DM Sans");
  });
  it("lo elegido en el panel reemplaza a la original", () => {
    const f = resolveFonts({ "font.heading": "Playfair Display", "font.body": "Inter" });
    expect([f.heading.family, f.body.family]).toEqual(["Playfair Display", "Inter"]);
    expect(fontVariablesCss(f)).toContain('--font-display:"Playfair Display"');
    expect(fontVariablesCss(f)).toContain('--font-body:"Inter"');
  });
  it("un valor desconocido nunca rompe la página: vuelve a la original", () => {
    const f = resolveFonts({ "font.heading": "Comic Papyrus", "font.body": "" });
    expect([f.heading.family, f.body.family]).toEqual(["Bodoni Moda", "DM Sans"]);
  });
  it("pide a Google solo las dos fuentes elegidas, sin repetir", () => {
    const href = googleFontsHref([HEADING_FONTS[1]!, BODY_FONTS[1]!, BODY_FONTS[1]!]);
    expect(href.startsWith("https://fonts.googleapis.com/css2?")).toBe(true);
    expect(href.match(/family=/g)).toHaveLength(2);
    expect(href).toContain("display=swap");
  });
  it("cada tipografía es válida: nombre único, pedido bien formado y etiqueta con su nombre", () => {
    for (const list of [HEADING_FONTS, BODY_FONTS]) {
      expect(new Set(list.map((f) => f.family)).size).toBe(list.length);
      for (const f of list) {
        expect(f.gf, f.family).toMatch(/^[A-Za-z0-9+]+(:(ital,)?(opsz,)?wght@[\d.;,]+)?$/);
        expect(f.gf.startsWith(f.family.replace(/ /g, "+")), f.family).toBe(true);
        expect(f.label.startsWith(f.family), f.family).toBe(true);
        expect(f.group.length).toBeGreaterThan(0);
      }
    }
    expect(HEADING_FONTS.length).toBeGreaterThanOrEqual(25);
    expect(BODY_FONTS.length).toBeGreaterThanOrEqual(15);
  });
  it("el panel ofrece exactamente las fuentes disponibles y sus defaults son válidos", () => {
    const tip = CONTENT_GROUPS.find((g) => g.id === "tipografias")!;
    for (const f of tip.fields) expect(f.options!.map((o) => o.value)).toContain(CONTENT_DEFAULTS[f.key]);
    expect(CONTENT_DEFAULTS["home.hero.shade"]).toBe("media");
  });
});
