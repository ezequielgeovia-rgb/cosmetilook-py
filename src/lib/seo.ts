import { CONTENT_DEFAULTS } from "@/data/site-content";

type Meta = { title?: string; name?: string; property?: string; content?: string };

function build(title: string, description: string, image?: string | null): { meta: Meta[] } {
  const meta: Meta[] = [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ];
  if (image) meta.push({ property: "og:image", content: image }, { name: "twitter:image", content: image });
  return { meta };
}

/** Páginas fijas: el título y la descripción se editan en /admin → Textos y fotos. */
export type SeoPage = "home" | "products" | "categories" | "combos" | "catalog" | "about" | "dist" | "contact";
export function seoPage(content: Record<string, string> | undefined, page: SeoPage) {
  const pick = (k: string) => content?.[k] || CONTENT_DEFAULTS[k] || "";
  return build(pick(`seo.${page}.title`), pick(`seo.${page}.description`), content?.["seo.image"]);
}

/** Páginas sin edición propia (productos, legales): agrega el nombre de la marca al título. */
export function seo(title: string, description: string, image?: string | null) {
  const full = title.startsWith("Cosmetilook") ? title : `${title} | Cosmetilook PY`;
  return build(full, description, image);
}
