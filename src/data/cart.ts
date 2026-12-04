import { formatGs, type Product } from "@/data/catalog";

/** Pedido de la clienta: id de producto → cantidad. Se guarda en su teléfono (localStorage). */
export const CART_KEY = "cosmetilook-pedido-v1";
export const MAX_QTY = 99;
export type CartLines = Record<string, number>;
export type OrderItem = { product: Product; qty: number };

export const clampQty = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(Number.isFinite(n) ? n : 0)));

export function setQty(lines: CartLines, id: string, qty: number): CartLines {
  const q = clampQty(qty);
  const next = { ...lines };
  if (q === 0) delete next[id];
  else next[id] = q;
  return next;
}
export const addOne = (lines: CartLines, id: string): CartLines => setQty(lines, id, (lines[id] ?? 0) + 1);

/** Lee lo guardado con cuidado: ignora cualquier cosa que no sea { id: cantidad }. */
export function parseLines(raw: unknown): CartLines {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: CartLines = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    const q = clampQty(Number(v));
    if (q > 0) out[id] = q;
  }
  return out;
}

/** Solo entran al pedido los productos que existen y están disponibles. Mantiene el orden en que se agregaron. */
export function orderItems(lines: CartLines, products: Product[]): OrderItem[] {
  const byId = new Map(products.map((p) => [p.id, p] as const));
  return Object.entries(lines).flatMap(([id, qty]) => {
    const product = byId.get(id);
    return product && product.status === "available" && qty > 0 ? [{ product, qty }] : [];
  });
}

export function orderTotal(items: OrderItem[]) {
  let total = 0, priced = 0, unpriced = 0;
  for (const { product, qty } of items) {
    if (product.price == null) unpriced += 1;
    else { total += product.price * qty; priced += 1; }
  }
  return { total, priced, unpriced, units: items.reduce((n, i) => n + i.qty, 0) };
}

/** Mensaje de WhatsApp con todo el pedido. El total es estimado: los precios se confirman por WhatsApp. */
export function orderMessage(items: OrderItem[], intro: string, outro: string): string {
  const { total, priced, unpriced } = orderTotal(items);
  const lines = items.map(({ product: p, qty }) => {
    const name = `${p.name}${p.presentation ? ` (${p.presentation})` : ""}`;
    return `• ${qty} × ${name} — ${p.price == null ? "consultar precio" : formatGs(p.price * qty)}`;
  });
  const parts = [intro, "", ...lines, ""];
  if (priced > 0) {
    const extra = unpriced > 0 ? ` (sin contar ${unpriced} ${unpriced === 1 ? "producto a consultar" : "productos a consultar"})` : "";
    parts.push(`Total estimado: ${formatGs(total)}${extra}`, "");
  }
  parts.push(outro);
  return parts.join("\n");
}
