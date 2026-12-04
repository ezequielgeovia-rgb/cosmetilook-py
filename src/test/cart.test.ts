import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/catalog.functions", () => ({ getPublicCatalog: vi.fn() }));
import { addOne, clampQty, orderItems, orderMessage, orderTotal, parseLines, setQty } from "@/data/cart";
import type { Product } from "@/data/catalog";

const p = (over: Partial<Product>): Product => ({ id: "a", slug: "a", name: "Producto A", presentation: "400 ml", price: 10000, status: "available", ...over }) as Product;

describe("pedido (canasta)", () => {
  it("agregar suma de a uno y poner cantidad 0 lo quita", () => {
    let l = addOne({}, "a"); l = addOne(l, "a");
    expect(l).toEqual({ a: 2 });
    expect(setQty(l, "a", 0)).toEqual({});
  });
  it("la cantidad nunca baja de 0 ni pasa de 99", () => {
    expect(clampQty(-3)).toBe(0);
    expect(clampQty(500)).toBe(99);
    expect(clampQty(Number.NaN)).toBe(0);
    expect(clampQty(2.9)).toBe(2);
  });
  it("lo guardado en el teléfono se lee con cuidado y se descarta lo raro", () => {
    expect(parseLines({ a: 2, b: "3", c: 0, d: "x", e: -1 })).toEqual({ a: 2, b: 3 });
    expect(parseLines(null)).toEqual({});
    expect(parseLines([1, 2])).toEqual({});
    expect(parseLines("hola")).toEqual({});
  });
  it("solo entran productos que existen y están disponibles", () => {
    const products = [p({ id: "a" }), p({ id: "b", status: "coming_soon" }), p({ id: "c", status: "out_of_stock" })];
    const items = orderItems({ a: 1, b: 1, c: 1, borrado: 4 }, products);
    expect(items.map((i) => i.product.id)).toEqual(["a"]);
  });
  it("calcula el total y cuenta los productos sin precio aparte", () => {
    const items = [{ product: p({ id: "a", price: 25000 }), qty: 2 }, { product: p({ id: "b", price: null }), qty: 1 }];
    expect(orderTotal(items)).toEqual({ total: 50000, priced: 1, unpriced: 1, units: 3 });
  });
  it("el mensaje de WhatsApp lista cada producto con cantidad y total estimado", () => {
    const items = [{ product: p({ id: "a", name: "Shampoo X", presentation: "400 ml", price: 25000 }), qty: 2 }];
    const msg = orderMessage(items, "Hola, quiero hacer este pedido:", "¿Me confirman disponibilidad y la entrega?");
    expect(msg).toBe("Hola, quiero hacer este pedido:\n\n• 2 × Shampoo X (400 ml) — Gs. 50.000\n\nTotal estimado: Gs. 50.000\n\n¿Me confirman disponibilidad y la entrega?");
  });
  it("si algún producto no tiene precio lo avisa y no inventa un total", () => {
    const sinPrecio = [{ product: p({ id: "a", price: null }), qty: 1 }];
    expect(orderMessage(sinPrecio, "Hola", "Gracias")).not.toContain("Total estimado");
    const mixto = [{ product: p({ id: "a", price: 1000 }), qty: 1 }, { product: p({ id: "b", price: null }), qty: 1 }];
    expect(orderMessage(mixto, "Hola", "Gracias")).toContain("sin contar 1 producto a consultar");
  });
});
