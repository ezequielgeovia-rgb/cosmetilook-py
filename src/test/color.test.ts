import { describe, expect, it } from "vitest";
import { ACCENT_PRESETS, DEFAULT_ACCENT, contrastOnHero, isHex, safeAccent } from "@/lib/color";

describe("color de la palabra destacada", () => {
  it("el rosa original y todos los colores sugeridos se leen bien", () => {
    for (const p of ACCENT_PRESETS) expect(contrastOnHero(p.hex), p.name).toBeGreaterThanOrEqual(4.5);
  });
  it("un color válido y legible se respeta", () => {
    expect(safeAccent("#E8C777")).toBe("#e8c777");
  });
  it("un color oscuro (ilegible sobre ciruela) vuelve al rosa original", () => {
    expect(safeAccent("#222222")).toBe(DEFAULT_ACCENT);
    expect(safeAccent("#3b1a2a")).toBe(DEFAULT_ACCENT);
  });
  it("valores raros o malintencionados nunca llegan al CSS", () => {
    for (const v of ["", undefined, "red", "#fff", "#gggggg", "#ffffff; background:red", "url(x)"]) expect(safeAccent(v)).toBe(DEFAULT_ACCENT);
    expect(isHex("#abcdef")).toBe(true);
    expect(isHex("#abcde")).toBe(false);
  });
});
