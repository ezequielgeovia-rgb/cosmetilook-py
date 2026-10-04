// Fotos extraídas del Vademécum. Para reemplazar una, guardá un archivo con el mismo nombre en src/assets/products.
const files = import.meta.glob("@/assets/products/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const bySlug = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(/\.jpg$/, ""), url]));

export function productImage(slug: string): string | null {
  return bySlug[slug] ?? null;
}
