import still from "@/assets/product-still.jpg";
import detail from "@/assets/hair-detail.jpg";
import curls from "@/assets/hair-curls.jpg";

export type Product = {
  id: string; name: string; slug: string; category: string; line: string; description: string;
  benefits: string[]; hairType: string[]; needs: string[]; ingredients: string[]; howToUse: string;
  presentation: string; images: string[]; featured: boolean; price: number | null; available: boolean;
};
export const categories = [
  { name: "Shampoos", description: "El primer paso de una rutina consciente.", image: still },
  { name: "Acondicionadores", description: "Suavidad y cuidado después del lavado.", image: detail },
  { name: "Mascarillas", description: "Un momento de cuidado intensivo.", image: still },
  { name: "Tratamientos", description: "Rituales para necesidades específicas.", image: curls },
  { name: "Reparación", description: "Cuidado para fibras sensibilizadas.", image: detail },
  { name: "Hidratación", description: "Para una sensación de frescura y suavidad.", image: curls },
  { name: "Nutrición", description: "Una rutina para cabellos que piden más.", image: still },
  { name: "Color", description: "Cuidado pensado para cabello teñido.", image: detail },
  { name: "Anti-frizz", description: "Para un acabado más disciplinado.", image: curls },
  { name: "Rizos", description: "Cuidado que acompaña cada curva.", image: curls },
  { name: "Styling", description: "Dale forma a tu estilo.", image: detail },
  { name: "Finalizadores", description: "El toque final de cada rutina.", image: still },
];
const demo = (id: number, category: string, line: string, hairType: string[], needs: string[], image: string, presentation: string): Product => ({
  id: String(id).padStart(2, "0"), name: `Producto Demo ${String(id).padStart(2, "0")}`, slug: `producto-demo-${String(id).padStart(2, "0")}`,
  category, line, description: `Ejemplo de ${category.toLowerCase()} de la línea ${line.toLowerCase()}. La información de este producto es demostrativa y se reemplazará por la ficha oficial.`,
  benefits: ["Beneficio de ejemplo: cuidado capilar", "Beneficio de ejemplo: rutina profesional", "Beneficio de ejemplo: acabado suave"],
  hairType, needs, ingredients: ["Activos por confirmar con la ficha oficial"],
  howToUse: "Modo de uso pendiente de la información oficial del producto.", presentation,
  images: [image, still], featured: id <= 4, price: null, available: true,
});
export const products: Product[] = [
  demo(1, "Shampoos", "Esencial", ["Todo tipo"], ["Hidratación"], still, "Presentación por confirmar"),
  demo(2, "Acondicionadores", "Esencial", ["Seco"], ["Nutrición"], still, "Presentación por confirmar"),
  demo(3, "Mascarillas", "Ritual", ["Dañado"], ["Reparación"], still, "Presentación por confirmar"),
  demo(4, "Tratamientos", "Ritual", ["Rizado"], ["Definición"], still, "Presentación por confirmar"),
  demo(5, "Reparación", "Ritual", ["Dañado"], ["Reparación"], still, "Presentación por confirmar"),
  demo(6, "Hidratación", "Esencial", ["Seco"], ["Hidratación"], still, "Presentación por confirmar"),
  demo(7, "Rizos", "Textura", ["Rizado"], ["Definición"], still, "Presentación por confirmar"),
  demo(8, "Anti-frizz", "Textura", ["Todo tipo"], ["Control de frizz"], still, "Presentación por confirmar"),
  demo(9, "Nutrición", "Esencial", ["Seco"], ["Nutrición"], still, "Presentación por confirmar"),
  demo(10, "Color", "Color", ["Teñido"], ["Protección del color"], still, "Presentación por confirmar"),
  demo(11, "Styling", "Textura", ["Todo tipo"], ["Definición"], still, "Presentación por confirmar"),
  demo(12, "Finalizadores", "Textura", ["Todo tipo"], ["Control de frizz"], still, "Presentación por confirmar"),
];
export const unique = (key: "category" | "line") => [...new Set(products.map((p) => p[key]))];
export const uniqueArray = (key: "hairType" | "needs") => [...new Set(products.flatMap((p) => p[key]))];
