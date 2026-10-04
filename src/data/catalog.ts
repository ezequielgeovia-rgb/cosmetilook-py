import { products } from "./products";
import type { Product } from "./catalog-types";

export type { Product, ProductStatus } from "./catalog-types";
export { statusLabel } from "./catalog-types";
export { products };

const categoryInfo: Record<string, string> = {
  Shampoo: "El primer paso de cada rutina.",
  Acondicionadores: "Suavidad y cuidado después del lavado.",
  Mascarillas: "Tratamiento intensivo para cada necesidad.",
  Tratamientos: "Reparación, brillo y cuidados específicos.",
  "Protección térmica": "Protección frente al calor de planchas y secadores.",
  Peinado: "Cremas, leches y sprays para peinar.",
  Ceras: "Ceras de modelado para cada estilo.",
  Geles: "Fijación y modelado para tu peinado.",
  "Cuidado corporal": "Cremas para manos y cuerpo.",
  "Cuidado personal": "Vaselina y sanitizantes.",
  Fragancias: "Fragancias femeninas y masculinas.",
};

const order = Object.keys(categoryInfo);
export const categories = order
  .map((name) => {
    const items = products.filter((p) => p.category === name);
    return { name, description: categoryInfo[name], image: items.find((p) => p.image)?.image ?? "", count: items.length };
  })
  .filter((c) => c.count > 0);

export const unique = (key: "category" | "line" | "brand") => {
  const values = [...new Set(products.map((p) => p[key]))];
  return key === "category" ? order.filter((c) => values.includes(c)) : values;
};
export const uniqueArray = (key: "hairType") => [...new Set(products.flatMap((p) => p[key]))];

export const consultMessage = (p: Product) =>
  p.status === "coming_soon"
    ? `Hola IYOSEI PY, quiero consultar cuándo estará disponible el producto ${p.name}${p.presentation ? ` (${p.presentation})` : ""}.`
    : `Hola IYOSEI PY, quiero consultar por el producto ${p.name}${p.presentation ? ` (${p.presentation})` : ""}.`;
